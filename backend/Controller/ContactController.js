import prisma from "../config/prisma.js";
import asyncHandler from "../Middleware/asyncHandler.js";

/**
 * Submits a public contact inquiry message.
 */
const createContactMessage = asyncHandler(async (req, res) => {
    const { name, email, subject, message } = req.body;
    const contactMessage = await prisma.contactMessage.create({
        data: { name, email, subject, message },
    });
    res.status(201).json(contactMessage);
});

/**
 * Fetches all contact messages ordered from newest to oldest.
 */
const getContactMessages = asyncHandler(async (req, res) => {
    const messages = await prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
    });
    res.json(messages);
});

/**
 * Marks a contact message as read.
 */
const markContactMessageRead = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    const msg = await prisma.contactMessage.update({
        where: { id },
        data: { isRead: true },
    });
    res.json(msg);
});

/**
 * Deletes a contact message by ID.
 */
const deleteContactMessage = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id);
    await prisma.contactMessage.delete({ where: { id } });
    res.json({ message: "Message deleted successfully" });
});

export default {
    createContactMessage,
    getContactMessages,
    markContactMessageRead,
    deleteContactMessage,
};
