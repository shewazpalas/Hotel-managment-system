import net from "node:net";
import tls from "node:tls";

const SMTP_TIMEOUT_MS = 15000;

const getMailConfig = () => {
    const user = process.env.SMTP_USER || process.env.EMAIL_USER || "";
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || "";
    const host = process.env.SMTP_HOST || (user.endsWith("@gmail.com") ? "smtp.gmail.com" : "");
    const port = parseInt(process.env.SMTP_PORT || "587", 10);
    const secure = process.env.SMTP_SECURE === "true" || port === 465;
    const from = process.env.SMTP_FROM || user || "no-reply@shewahotel.local";
    const resendApiKey = process.env.RESEND_API_KEY || "";

    return {
        host,
        port,
        secure,
        user,
        pass,
        from,
        resendApiKey,
    };
};

const isEmailConfigured = () => {
    const cfg = getMailConfig();
    return Boolean(cfg.resendApiKey || (cfg.host && cfg.user && cfg.pass));
};

/**
 * Creates a line-oriented SMTP command/response session over a net/tls socket.
 */
const createSmtpSession = (socket) => {
    let buffer = "";
    let activeSocket = socket;
    const waiters = [];

    const flushWaiter = (err, line) => {
        const nextWaiter = waiters.shift();
        if (!nextWaiter) return;
        if (err) {
            nextWaiter.reject(err);
        } else {
            nextWaiter.resolve(line);
        }
    };

    const attachListeners = (targetSocket) => {
        targetSocket.setEncoding("utf8");
        targetSocket.setTimeout(SMTP_TIMEOUT_MS);

        targetSocket.on("data", (chunk) => {
            buffer += chunk;
            const lines = buffer.split("\r\n");
            buffer = lines.pop() ?? "";

            for (const line of lines) {
                if (/^\d{3} /.test(line)) {
                    flushWaiter(null, line);
                }
            }
        });

        targetSocket.on("error", (err) => flushWaiter(err));
        targetSocket.on("timeout", () => flushWaiter(new Error("SMTP connection timed out")));
    };

    attachListeners(activeSocket);

    const readResponse = (expectedPrefix) =>
        new Promise((resolve, reject) => {
            waiters.push({ resolve, reject });
        }).then((line) => {
            if (!line.startsWith(expectedPrefix)) {
                throw new Error(`SMTP unexpected response: ${line}`);
            }
            return line;
        });

    const sendCommand = (command, expectedPrefix) => {
        activeSocket.write(`${command}\r\n`);
        return readResponse(expectedPrefix);
    };

    const upgradeTls = (host) =>
        new Promise((resolve, reject) => {
            const tlsSocket = tls.connect(
                {
                    socket: activeSocket,
                    servername: host,
                    minVersion: "TLSv1.2",
                },
                () => {
                    activeSocket = tlsSocket;
                    attachListeners(activeSocket);
                    resolve();
                }
            );
            tlsSocket.on("error", reject);
        });

    const close = () => {
        activeSocket.end();
    };

    return {
        readResponse,
        sendCommand,
        upgradeTls,
        writeRaw: (data) => activeSocket.write(data),
        close,
    };
};

const sendViaSmtp = async ({ host, port, secure, user, pass, from }, { to, subject, text, html }) => {
    const initialSocket = await new Promise((resolve, reject) => {
        const sock = secure
            ? tls.connect({ host, port, servername: host, minVersion: "TLSv1.2" }, () => resolve(sock))
            : net.connect({ host, port }, () => resolve(sock));
        sock.setTimeout(SMTP_TIMEOUT_MS);
        sock.on("error", reject);
    });

    const session = createSmtpSession(initialSocket);

    try {
        await session.readResponse("220");
        await session.sendCommand("EHLO localhost", "250");

        if (!secure) {
            await session.sendCommand("STARTTLS", "220");
            await session.upgradeTls(host);
            await session.sendCommand("EHLO localhost", "250");
        }

        await session.sendCommand("AUTH LOGIN", "334");
        await session.sendCommand(Buffer.from(user).toString("base64"), "334");
        await session.sendCommand(Buffer.from(pass).toString("base64"), "235");

        const fromAddress = from.match(/<([^>]+)>/)?.[1] || from;
        await session.sendCommand(`MAIL FROM:<${fromAddress}>`, "250");
        await session.sendCommand(`RCPT TO:<${to}>`, "250");
        await session.sendCommand("DATA", "354");

        const boundary = `----shewa_${Date.now()}`;
        const rawMessage = [
            `From: ${from}`,
            `To: ${to}`,
            `Subject: ${subject}`,
            "MIME-Version: 1.0",
            `Content-Type: multipart/alternative; boundary="${boundary}"`,
            "",
            `--${boundary}`,
            "Content-Type: text/plain; charset=UTF-8",
            "",
            text,
            "",
            `--${boundary}`,
            "Content-Type: text/html; charset=UTF-8",
            "",
            html,
            "",
            `--${boundary}--`,
            ".",
            "",
        ]
            .map((line) => (line.startsWith(".") && line !== "." ? `.${line}` : line))
            .join("\r\n");

        session.writeRaw(rawMessage);
        await session.readResponse("250");
        await session.sendCommand("QUIT", "221").catch(() => {});
    } finally {
        session.close();
    }
};

const sendViaResend = async ({ resendApiKey, from }, { to, subject, text, html }) => {
    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
            from,
            to,
            subject,
            text,
            html,
        }),
    });

    if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`Resend API error (${res.status}): ${body}`);
    }
};

/**
 * Sends a 6-digit password reset OTP via Resend API or SMTP (logs to console if unconfigured in dev).
 */
const sendPasswordResetOtpEmail = async (to, otp) => {
    const cfg = getMailConfig();
    const subject = "Shewa Hotel - Password Reset Code";
    const text = `Your Shewa Hotel password reset code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request a password reset, please ignore this email.`;
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #1e3a8a; margin-top: 0;">Shewa Hotel Password Reset</h2>
            <p style="color: #334155; font-size: 15px;">Use the 6-digit verification code below to reset your password:</p>
            <div style="background: #f1f5f9; border-radius: 8px; padding: 16px; text-align: center; margin: 20px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0f172a;">${otp}</span>
            </div>
            <p style="color: #64748b; font-size: 13px;">This code expires in 10 minutes. Never share this code with anyone.</p>
        </div>
    `;

    if (cfg.resendApiKey) {
        await sendViaResend(cfg, { to, subject, text, html });
        return { sent: true, provider: "resend" };
    }

    if (cfg.host && cfg.user && cfg.pass) {
        await sendViaSmtp(cfg, { to, subject, text, html });
        return { sent: true, provider: "smtp" };
    }

    if (process.env.NODE_ENV !== "production") {
        console.warn(`[Mailer] SMTP/RESEND not configured. Dev OTP for ${to}: ${otp}`);
        return { sent: false, fallback: true };
    }

    throw new Error("Email service is not configured on the server");
};

export default {
    isEmailConfigured,
    sendPasswordResetOtpEmail,
};

