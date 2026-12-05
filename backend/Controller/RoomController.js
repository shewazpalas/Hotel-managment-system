import prisma from "../config/prisma.js";
import redis from "../config/redis.js";

const ROOMS_CACHE_KEY = "cache:rooms";
const CACHE_TTL_SECONDS = 60;

/**
 * Creates a new hotel room (requires MANAGE_ROOMS permission).
 */
async function createRoom(req, res) {
    if (!req.user.permissions.includes("MANAGE_ROOMS")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_ROOMS permission" });
    }

    const { roomNumber, type, price } = req.body;
    try {
        const room = await prisma.room.create({
            data: {
                roomNumber,
                type,
                price,
                isAvailable: true,
            },
        });
        await redis.del(ROOMS_CACHE_KEY);
        res.status(201).json(room);
    } catch (error) {
        console.log(error);
        if (error.code === "P2002") {
            return res.status(400).json({ message: "A room with this number already exists" });
        }
        res.status(500).json({ error: "Failed to create room", message: error.message });
    }
}

/**
 * Fetches all rooms ordered by room number ascending.
 */
async function getRooms(req, res) {
    try {
        const cached = await redis.get(ROOMS_CACHE_KEY);
        if (cached) {
            return res.json(cached);
        }

        const rooms = await prisma.room.findMany({
            orderBy: { roomNumber: "asc" },
        });
        await redis.set(ROOMS_CACHE_KEY, rooms, CACHE_TTL_SECONDS);
        res.json(rooms);
    } catch (error) {
        console.error("[Rooms] Fetch error:", {
            code: error.code,
            message: error.message,
            cause: error.cause,
        });
        res.status(500).json({
            error: "Failed to fetch rooms",
            message: error.cause?.message || error.message,
        });
    }
}

/**
 * Updates a room's details (requires MANAGE_ROOMS permission).
 */
async function updateRoom(req, res) {
    if (!req.user.permissions.includes("MANAGE_ROOMS")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const { id } = req.params;
    const { roomNumber, type, price } = req.body;
    try {
        const room = await prisma.room.update({
            where: { id },
            data: { roomNumber, type, price: parseFloat(price) },
        });
        await redis.del(ROOMS_CACHE_KEY);
        res.json(room);
    } catch (error) {
        if (error.code === "P2002") return res.status(400).json({ error: "Room number exists" });
        res.status(500).json({ error: "Failed to update room" });
    }
}

/**
 * Deletes a room by ID (requires MANAGE_ROOMS permission).
 */
async function deleteRoom(req, res) {
    if (!req.user.permissions.includes("MANAGE_ROOMS")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const { id } = req.params;
    try {
        await prisma.room.delete({ where: { id } });
        await redis.del(ROOMS_CACHE_KEY);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: "Failed to delete room" });
    }
}


export default {
    createRoom,
    getRooms,
    updateRoom,
    deleteRoom,
};
