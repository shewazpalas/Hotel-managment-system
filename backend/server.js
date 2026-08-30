import express from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import jwt from "jsonwebtoken";
import "dotenv/config";
import cors from "cors";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const app = express();
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
    console.log(`[DEBUG] Incoming request: ${req.method} ${req.url}`);
    next();
});
// JWT Authentication Middleware
async function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>
    if (!token) return res.status(401).json({ message: 'Access token required' });
 
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Fetch dynamic role permissions from DB
        const perms = await prisma.rolePermission.findMany({
            where: { role: decoded.role },
            select: { permission: true }
        });
        
        decoded.permissions = perms.map(p => p.permission);
        
        // Give SUPER_ADMIN implicit full access if they don't have it seeded yet
        if (decoded.role === 'SUPER_ADMIN') {
            decoded.permissions = ['MANAGE_EMPLOYEES', 'MANAGE_MENU', 'MANAGE_ROOMS', 'VIEW_SALES', 'MANAGE_PERMISSIONS'];
        }

        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Invalid or expired token' });
    }
}


app.post('/register', async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;
        const encryptedpassword = bcrypt.hashSync(password, 10)

        const user = await prisma.user.create({
            data: {
                name: name,
                email: email,
                phone: phone,
                password: encryptedpassword,
                role: role || 'USER',
            }
        });

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret123', { expiresIn: '24h' });
        const { password: _, ...safeUser } = user;

        res.json({ user: safeUser, token });
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(400).json({ message: 'Email or phone number already in use' });
        }
        res.status(500).json({ message: 'Registration failed', error: error.message });
    }
})

app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) { return res.status(404).json({ message: 'User not found' }) }
    const isPasswordValid = bcrypt.compareSync(password, user.password)
    if (!isPasswordValid) { return res.status(401).json({ message: 'Invalid password' }) }

    // Sign a JWT token with the user's id, email, and role
    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    )

    // Remove password from the response for security
    const { password: _, ...safeUser } = user
    res.json({ user: safeUser, token })
})

app.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    // Generate a short-lived reset token (valid for 15 minutes)
    const resetToken = jwt.sign(
        { id: user.id, intent: 'password-reset' },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
    );

    // In a real application, you would send an email here.
    // For this demonstration, we'll return the token directly in the response.
    res.json({ 
        message: 'Password reset token generated (mock email)',
        resetToken 
    });
});

app.post('/reset-password', async (req, res) => {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
        return res.status(400).json({ message: 'Token and new password are required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        if (decoded.intent !== 'password-reset') {
            return res.status(400).json({ message: 'Invalid token intent' });
        }

        const encryptedpassword = bcrypt.hashSync(newPassword, 10);
        
        await prisma.user.update({
            where: { id: decoded.id },
            data: { password: encryptedpassword }
        });

        res.json({ message: 'Password has been reset successfully' });
    } catch (err) {
        res.status(400).json({ message: 'Invalid or expired reset token' });
    }
});
app.post('/rooms', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('MANAGE_ROOMS')) {
        return res.status(403).json({ message: 'Forbidden: Requires MANAGE_ROOMS permission' });
    }
    const { roomNumber, type, price } = req.body;
    try {
        const room = await prisma.room.create({
            data: {
                roomNumber,
                type,
                price,
                isAvailable: true
            }
        });
        res.status(201).json(room);
    } catch (error) {
        console.log(error);
        if (error.code === 'P2002') {
            return res.status(400).json({ message: 'A room with this number already exists' });
        }
        res.status(500).json({ error: 'Failed to create room', message: error.message });
    }
});

// Book a room (Protected route)
app.post('/bookings', authenticateToken, async (req, res) => {
    const { roomId, checkInDate, checkOutDate } = req.body;
    const userId = req.user.id; // From the authenticateToken middleware

    try {
        // 1. Check if room exists and is available
        const room = await prisma.room.findUnique({ where: { id: roomId } });
        if (!room || !room.isAvailable) {
            return res.status(400).json({ message: 'Room is not available' });
        }

        // 2. Create the booking and update room status inside a Transaction
        const [booking, updatedRoom] = await prisma.$transaction([
            prisma.booking.create({
                data: {
                    userId: userId,
                    roomId: roomId,
                    checkInDate: new Date(checkInDate),
                    checkOutDate: new Date(checkOutDate),
                }
            }),
            prisma.room.update({
                where: { id: roomId },
                data: { isAvailable: false }
            })
        ]);

        res.status(201).json({ message: 'Room booked successfully', booking });
    } catch (error) {
        res.status(500).json({ error: 'Failed to book room' });
    }
});
// Get all available rooms
app.get('/rooms', async (req, res) => {
    try {
        const rooms = await prisma.room.findMany();
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch rooms' });
    }
});

//get user's bookings (Protected route)
app.get('/my-bookings', authenticateToken, async (req, res) => {
    try {
        const bookings = await prisma.booking.findMany({
            where: { userId: req.user.id },
            include: { room: true } // Joins the room data
        });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch your bookings' });
    }
});






// ============================================
// Employee & Admin Management Routes
// ============================================

app.post('/employees', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('MANAGE_EMPLOYEES')) {
        return res.status(403).json({ message: 'Forbidden: Requires MANAGE_EMPLOYEES permission' });
    }
    const { name, email, phone, password, role } = req.body;
    // Allow SUPER_ADMIN to create MANAGER, WAITER, CHEF, CASHIER
    // Allow MANAGER to create WAITER, CHEF, CASHIER
    if (req.user.role === 'MANAGER' && role === 'MANAGER') {
        return res.status(403).json({ message: 'Forbidden: Managers cannot create other Managers' });
    }
    if (role === 'SUPER_ADMIN' || role === 'USER') {
        return res.status(400).json({ message: 'Invalid role assignment' });
    }
    
    try {
        const encryptedpassword = bcrypt.hashSync(password, 10);
        const employee = await prisma.user.create({
            data: {
                name,
                email,
                phone,
                password: encryptedpassword,
                role: role // Should be 'MANAGER', 'WAITER', 'CHEF', or 'CASHIER'
            }
        });
        const { password: _, ...safeEmployee } = employee;
        res.status(201).json(safeEmployee);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create employee', message: error.message });
    }
});

app.get('/employees', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('MANAGE_EMPLOYEES')) {
        return res.status(403).json({ message: 'Forbidden: Requires MANAGE_EMPLOYEES permission' });
    }
    
    try {
        const employees = await prisma.user.findMany({
            where: {
                role: {
                    in: ['SUPER_ADMIN', 'MANAGER', 'WAITER', 'shef', 'CASHIER']
                }
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                createdAt: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
        res.json(employees);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch employees' });
    }
});

app.delete('/employees/:id', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('MANAGE_EMPLOYEES')) {
        return res.status(403).json({ message: 'Forbidden: Requires MANAGE_EMPLOYEES permission' });
    }
    
    const id = parseInt(req.params.id);
    
    // Check if the user exists and isn't the logged in user
    if (id === req.user.id) {
        return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    
    try {
        await prisma.user.delete({
            where: { id }
        });
        res.json({ message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete employee' });
    }
});

// ============================================
// Menu Routes
// ============================================

app.get('/menu', async (req, res) => {
    try {
        const menu = await prisma.menuItem.findMany({
            where: { isAvailable: true }
        });
        res.json(menu);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch menu items' });
    }
});

app.post('/menu', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('MANAGE_MENU')) {
        return res.status(403).json({ message: 'Forbidden: Requires MANAGE_MENU permission' });
    }
    const { name, category, price } = req.body;
    try {
        const menuItem = await prisma.menuItem.create({
            data: { name, category, price: parseFloat(price) }
        });
        res.status(201).json(menuItem);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create menu item' });
    }
});

app.delete('/menu/:id', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('MANAGE_MENU')) {
        return res.status(403).json({ message: 'Forbidden: Requires MANAGE_MENU permission' });
    }
    try {
        await prisma.menuItem.update({
            where: { id: parseInt(req.params.id) },
            data: { isAvailable: false } // Soft delete
        });
        res.json({ message: 'Menu item removed' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to remove menu item' });
    }
});

// ============================================
// Sales Routes
// ============================================

app.post('/sales', authenticateToken, async (req, res) => {
    if (req.user.role === 'USER') {
        return res.status(403).json({ message: 'Forbidden: Staff only' });
    }
    const { items, totalAmount } = req.body; 
    // items should be array of { menuItemId, quantity, priceAtTime }
    
    try {
        const sale = await prisma.sale.create({
            data: {
                totalAmount: parseFloat(totalAmount),
                employeeId: req.user.id,
                items: {
                    create: items.map(item => ({
                        menuItemId: item.menuItemId,
                        priceAtTime: parseFloat(item.priceAtTime)
                    }))
                }
            },
            include: { items: true }
        });
        res.status(201).json(sale);
    } catch (error) {
        res.status(500).json({ error: 'Failed to record sale' });
    }
});

app.get('/sales', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('VIEW_SALES')) {
        return res.status(403).json({ message: 'Forbidden: Requires VIEW_SALES permission' });
    }
    try {
        const sales = await prisma.sale.findMany({
            include: {
                employee: { select: { name: true } },
                items: { include: { menuItem: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(sales);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch sales' });
    }
});


// ============================================
// Permissions Management Routes
// ============================================

app.get('/permissions', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('MANAGE_PERMISSIONS')) {
        return res.status(403).json({ message: 'Forbidden: Requires MANAGE_PERMISSIONS' });
    }
    try {
        const permissions = await prisma.rolePermission.findMany();
        res.json(permissions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch permissions' });
    }
});

app.post('/permissions', authenticateToken, async (req, res) => {
    if (!req.user.permissions.includes('MANAGE_PERMISSIONS')) {
        return res.status(403).json({ message: 'Forbidden: Requires MANAGE_PERMISSIONS' });
    }
    const { role, permission, isGranted } = req.body;
    try {
        if (isGranted) {
            // Grant permission
            await prisma.rolePermission.upsert({
                where: { role_permission: { role, permission } },
                update: {},
                create: { role, permission }
            });
        } else {
            // Revoke permission
            await prisma.rolePermission.deleteMany({
                where: { role, permission }
            });
        }
        res.json({ message: 'Permission updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update permission' });
    }
});

app.listen(3001, () => {
    console.log('Server running on port 3001')
})