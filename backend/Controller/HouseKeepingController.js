import prisma from "../config/prisma.js";

/**
 * Fetches all housekeeping tasks with associated room and employee name.
 */
async function getHousekeepingTasks(req, res) {
    try {
        const tasks = await prisma.housekeepingTask.findMany({
            include: { room: true, employee: { select: { name: true } } },
            orderBy: { createdAt: "desc" },
        });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch housekeeping tasks" });
    }
}

/**
 * Creates a new housekeeping task for a room.
 */
async function createHousekeepingTask(req, res) {
    const { roomId, employeeId, status, notes } = req.body;
    try {
        const task = await prisma.housekeepingTask.create({
            data: { roomId, employeeId, status, notes },
        });
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ error: "Failed to create housekeeping task" });
    }
}

/**
 * Updates a housekeeping task's assignee, status, or notes.
 */
async function updateHousekeepingTask(req, res) {
    const id = parseInt(req.params.id);
    const { employeeId, status, notes } = req.body;
    try {
        const task = await prisma.housekeepingTask.update({
            where: { id },
            data: { employeeId, status, notes },
        });
        res.json(task);
    } catch (error) {
        res.status(500).json({ error: "Failed to update housekeeping task" });
    }
}

/**
 * Deletes a housekeeping task by ID.
 */
async function deleteHousekeepingTask(req, res) {
    const id = parseInt(req.params.id);
    try {
        await prisma.housekeepingTask.delete({ where: { id } });
        res.json({ message: "Task deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete task" });
    }
}


export default {
    getHousekeepingTasks,
    createHousekeepingTask,
    updateHousekeepingTask,
    deleteHousekeepingTask,
};
