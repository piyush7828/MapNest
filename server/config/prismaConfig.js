import { PrismaClient } from '@prisma/client'

// Create Prisma client with connection pooling and better error handling
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
})

// Don't connect on import - let it connect when needed
// This prevents app from crashing on startup if connection fails

export {prisma}