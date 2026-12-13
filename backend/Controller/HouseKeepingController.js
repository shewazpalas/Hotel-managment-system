import prisma from "../config/prisma.js";
import asyncHandler from "../Middleware/asyncHandler.js";

/**
 * Fetches all housekeeping tasks with associated room and employee name.
 */
const getHousekeepingTasks = asyncHandler(async (req, res) => {
    const tasks = await prisma.housekeepingTask.findMany({
        include: { room: true, employee: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
    });
    res.json(tasks);
});

/**
 * Creates a new housekeeping task for a room.
 */
const createHousekeepingTask = asyncHandler(async (req, res) => {
    const { roomId, employeeId, status, notes } = req.body;
    const task = await prisma.housekeepingTask.create({
        data: { roomId, employeeId, status, notes },
    });
    res.status(201).json(task);
});

/**
 * Updates a housekeeping task's assignee, status, or notes.
 */
const updateHousekeepingTask = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    const { employeeId, status, notes } = req.body;
    const task = await prisma.housekeepingTask.update({
        where: { id },
        data: { employeeId, status, notes },
    });
    res.json(task);
});

/**
 * Deletes a housekeeping task by ID.
 */
const deleteHousekeepingTask = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    await prisma.housekeepingTask.delete({ where: { id } });
    res.json({ message: "Task deleted successfully" });
});

export default {
    getHousekeepingTasks,
    createHousekeepingTask,
    updateHousekeepingTask,
    deleteHousekeepingTask,
};
