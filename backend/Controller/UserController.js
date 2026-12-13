import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";
import permissionsConfig from "../config/permissions.js";
import asyncHandler from "../Middleware/asyncHandler.js";

/**
 * Creates a staff employee account (requires MANAGE_EMPLOYEES permission).
 */
const createEmployee = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_EMPLOYEES")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_EMPLOYEES permission" });
    }

    const { name, email, phone, password, role } = req.body;
    if (req.user.role === "MANAGER" && role === "MANAGER") {
        return res.status(403).json({ message: "Forbidden: Managers cannot create other Managers" });
    }
    if (role === "SUPER_ADMIN" || role === "USER") {
        return res.status(400).json({ message: "Invalid role assignment" });
    }

    const encryptedPassword = bcrypt.hashSync(password, 10);
    const employee = await prisma.user.create({
        data: {
            name,
            email,
            phone,
            password: encryptedPassword,
            role,
        },
    });
    const { password: _, ...safeEmployee } = employee;
    res.status(201).json(safeEmployee);
});

/**
 * Lists all staff employee accounts (requires MANAGE_EMPLOYEES permission).
 */
const getEmployees = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_EMPLOYEES")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_EMPLOYEES permission" });
    }

    const employees = await prisma.user.findMany({
        where: {
            role: {
                in: ["SUPER_ADMIN", "MANAGER", "WAITER", "CHEF", "CASHIER"],
            },
        },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    res.json(employees);
});

/**
 * Updates an employee's profile details and role.
 */
const updateEmployee = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_EMPLOYEES")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const id = parseInt(req.params.id);
    const { name, email, phone, role } = req.body;
    const user = await prisma.user.update({
        where: { id },
        data: { name, email, phone, role },
        select: { id: true, name: true, email: true, phone: true, role: true },
    });
    res.json(user);
});

/**
 * Deletes an employee account (prevents deleting the currently authenticated user).
 */
const deleteEmployee = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_EMPLOYEES")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_EMPLOYEES permission" });
    }

    const id = parseInt(req.params.id);
    if (id === req.user.id) {
        return res.status(400).json({ message: "Cannot delete your own account" });
    }

    await prisma.user.delete({
        where: { id },
    });
    res.json({ message: "Employee deleted successfully" });
});

/**
 * Returns all configured role-permission mappings.
 */
const getPermissions = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_PERMISSIONS")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_PERMISSIONS" });
    }

    const permissions = await prisma.rolePermission.findMany();
    res.json(permissions);
});

/**
 * Grants or revokes a permission for a role.
 */
const updatePermission = asyncHandler(async (req, res) => {
    if (!req.user.permissions.includes("MANAGE_PERMISSIONS")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_PERMISSIONS" });
    }

    const { role, permission, isGranted } = req.body;
    const editableRoles = ["MANAGER", "WAITER", "CHEF", "CASHIER"];
    if (!editableRoles.includes(role)) {
        return res.status(400).json({ message: "Invalid role for permission assignment" });
    }
    if (!permissionsConfig.ALL_PERMISSIONS.includes(permission)) {
        return res.status(400).json({ message: "Invalid permission name" });
    }

    if (isGranted) {
        await prisma.rolePermission.upsert({
            where: { role_permission: { role, permission } },
            update: {},
            create: { role, permission },
        });
    } else {
        await prisma.rolePermission.deleteMany({
            where: { role, permission },
        });
    }
    await permissionsConfig.invalidateRolePermissionsCache(role);
    res.json({ message: "Permission updated successfully" });
});

/**
 * Returns summary metrics for the admin dashboard.
 */
const getAdminStats = asyncHandler(async (req, res) => {
    const totalUsers = await prisma.user.count({ where: { role: "USER" } });
    const totalRooms = await prisma.room.count();
    const availableRooms = await prisma.room.count({ where: { isAvailable: true } });
    const activeBookings = await prisma.booking.count({ where: { status: "CONFIRMED" } });

    const totalRevenueResult = await prisma.invoice.aggregate({
        _sum: { grandTotal: true },
    });

    res.json({
        totalUsers,
        totalRooms,
        availableRooms,
        activeBookings,
        totalRevenue: totalRevenueResult._sum.grandTotal || 0,
    });
});

export default {
    createEmployee,
    getEmployees,
    updateEmployee,
    deleteEmployee,
    getPermissions,
    updatePermission,
    getAdminStats,
};
