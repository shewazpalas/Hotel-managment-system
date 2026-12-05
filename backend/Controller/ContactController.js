import prisma from "../config/prisma.js";

/**
 * Submits a public contact inquiry message.
 */
async function createContactMessage(req, res) {
    const { name, email, subject, message } = req.body;
    try {
        const contactMessage = await prisma.contactMessage.create({
            data: { name, email, subject, message },
        });
        res.status(201).json(contactMessage);
    } catch (error) {
        res.status(500).json({ error: "Failed to send message" });
    }
}

/**
 * Fetches all contact messages ordered from newest to oldest.
 */
async function getContactMessages(req, res) {
    try {
        const messages = await prisma.contactMessage.findMany({
            orderBy: { createdAt: "desc" },
        });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch messages" });
    }
}

/**
 * Marks a contact message as read.
 */
async function markContactMessageRead(req, res) {
    const id = parseInt(req.params.id);
    try {
        const msg = await prisma.contactMessage.update({
            where: { id },
            data: { isRead: true },
        });
        res.json(msg);
    } catch (error) {
        res.status(500).json({ error: "Failed to update message" });
    }
}

/**
 * Deletes a contact message by ID.
 */
async function deleteContactMessage(req, res) {
    const id = parseInt(req.params.id);
    try {
        await prisma.contactMessage.delete({ where: { id } });
        res.json({ message: "Message deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete message" });
    }
}


export default {
    createContactMessage,
    getContactMessages,
    markContactMessageRead,
    deleteContactMessage,
};
