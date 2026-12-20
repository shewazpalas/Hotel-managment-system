import prisma from "../config/prisma.js";
import redis from "../config/redis.js";
import asyncHandler from "../Middleware/asyncHandler.js";

const ROOMS_CACHE_KEY = "cache:rooms";
const CACHE_TTL_SECONDS = 60;

/**
 * Creates a new hotel room (requires MANAGE_ROOMS permission).
 */
const createRoom = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_ROOMS")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_ROOMS permission" });
    }

    const { roomNumber, type, price } = req.body;
    const room = await prisma.room.create({
        data: {
            roomNumber,
            type,
            price,
            isAvailable: true,
        },
    });
    await redis.delCache(ROOMS_CACHE_KEY);
    res.status(201).json(room);
});

/**
 * Fetches all rooms ordered by room number ascending.
 */
const getRooms = asyncHandler(async (req, res) => {
    const cached = await redis.getCache(ROOMS_CACHE_KEY);
    if (cached) {
        return res.json(cached);
    }

    const rooms = await prisma.room.findMany({
        orderBy: { roomNumber: "asc" },
    });
    await redis.setCache(ROOMS_CACHE_KEY, rooms, CACHE_TTL_SECONDS);
    res.json(rooms);
});

/**
 * Updates a room's details (requires MANAGE_ROOMS permission).
 */
const updateRoom = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_ROOMS")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const { id } = req.params;
    const { roomNumber, type, price } = req.body;
    const room = await prisma.room.update({
        where: { id },
        data: { roomNumber, type, price: parseFloat(price) },
    });
    await redis.delCache(ROOMS_CACHE_KEY);
    res.json(room);
});

/**
 * Deletes a room by ID (requires MANAGE_ROOMS permission).
 */
const deleteRoom = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_ROOMS")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const { id } = req.params;
    await prisma.room.delete({ where: { id } });
    await redis.delCache(ROOMS_CACHE_KEY);
    res.status(204).send();
});

export default {
    createRoom,
    getRooms,
    updateRoom,
    deleteRoom,
};
