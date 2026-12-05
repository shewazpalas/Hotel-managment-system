import { PrismaClient } from "@prisma/client";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
async function test() {
  try {
    const customers = await prisma.customer.findMany();
    console.log('Success Customers:', customers.length);
  } catch (e) {
    console.error('Error connecting to DB (Customers):', e.message);
  }
  
  try {
    const bookings = await prisma.booking.findMany();
    console.log('Success Bookings:', bookings.length);
  } catch (e) {
    console.error('Error connecting to DB (Bookings):', e.message);
  }
  
  await prisma.$disconnect();
}
test();
