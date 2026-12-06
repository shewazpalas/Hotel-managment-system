import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";
import permissionsConfig from "../config/permissions.js";

/**
 * Creates a staff employee account (requires MANAGE_EMPLOYEES permission).
 */
async function createEmployee(req, res) {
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

    try {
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
    } catch (error) {
        res.status(500).json({ error: "Failed to create employee", message: error.message });
    }
}

/**
 * Lists all staff employee accounts (requires MANAGE_EMPLOYEES permission).
 */
async function getEmployees(req, res) {
    if (!req.user.permissions.includes("MANAGE_EMPLOYEES")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_EMPLOYEES permission" });
    }

    try {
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
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch employees" });
    }
}

/**
 * Updates an employee's profile details and role.
 */
async function updateEmployee(req, res) {
    if (!req.user.permissions.includes("MANAGE_EMPLOYEES")) {
        return res.status(403).json({ message: "Forbidden" });
    }

    const id = parseInt(req.params.id);
    const { name, email, phone, role } = req.body;
    try {
        const user = await prisma.user.update({
            where: { id },
            data: { name, email, phone, role },
            select: { id: true, name: true, email: true, phone: true, role: true },
        });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: "Failed to update employee" });
    }
}

/**
 * Deletes an employee account (prevents deleting the currently authenticated user).
 */
async function deleteEmployee(req, res) {
    if (!req.user.permissions.includes("MANAGE_EMPLOYEES")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_EMPLOYEES permission" });
    }

    const id = parseInt(req.params.id);
    if (id === req.user.id) {
        return res.status(400).json({ message: "Cannot delete your own account" });
    }

    try {
        await prisma.user.delete({
            where: { id },
        });
        res.json({ message: "Employee deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete employee" });
    }
}

/**
 * Returns all configured role-permission mappings.
 */
async function getPermissions(req, res) {
    if (!req.user.permissions.includes("MANAGE_PERMISSIONS")) {
        return res.status(403).json({ message: "Forbidden: Requires MANAGE_PERMISSIONS" });
    }

    try {
        const permissions = await prisma.rolePermission.findMany();
        res.json(permissions);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch permissions" });
    }
}

/**
 * Grants or revokes a permission for a role.
 */
async function updatePermission(req, res) {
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

    try {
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
    } catch (error) {
        res.status(500).json({ error: "Failed to update permission" });
    }
}

/**
 * Returns summary metrics for the admin dashboard.
 */
async function getAdminStats(req, res) {
    try {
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
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch stats" });
    }
}


export default {
    createEmployee,
    getEmployees,
    updateEmployee,
    deleteEmployee,
    getPermissions,
    updatePermission,
    getAdminStats,
};
