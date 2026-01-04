// server/index.js
import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { auth } from 'express-oauth2-jwt-bearer';
import { userRoute } from './routes/userRoute.js';
import { residencyRoute } from './routes/residencyRoute.js';
import { prisma } from './config/prismaConfig.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
// Increase JSON payload limit to handle base64 images (50MB limit)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// ✅ Auth0 Middleware to protect routes
// Build auth config - audience is optional if not configured in Auth0
const authConfig = {
  issuerBaseURL: `https://${process.env.AUTH0_DOMAIN || "dev-03ifqltxbr6nn0hn.us.auth0.com"}/`,
  tokenSigningAlg: 'RS256',
};

// Only add audience if it's set in environment variables
if (process.env.AUTH0_AUDIENCE) {
  authConfig.audience = process.env.AUTH0_AUDIENCE;
  console.log("🔐 Auth0 audience configured:", process.env.AUTH0_AUDIENCE);
} else {
  console.log("⚠️ Auth0 audience not configured - tokens without audience will be accepted");
}

const jwtCheck = auth(authConfig);

// Test database connection
async function testDatabaseConnection() {
  try {
    await prisma.$connect();
    const count = await prisma.residency.count();
    console.log(`✅ Database connected! Found ${count} properties.`);
  } catch (error) {
    console.error('⚠️ Database connection failed:', error.message);
  }
}

// Routes
app.use('/api/user', userRoute); // public
app.use('/api/residency', residencyRoute); // Routes handle their own protection

// Error handling middleware (must be after routes)
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError' || err.status === 401 || err.code === 'credentials_required') {
    console.error("❌ JWT validation error:", err.message);
    return res.status(401).json({ 
      message: "Invalid or expired token. Please log out and log back in.",
      error: err.message 
    });
  }
  console.error("❌ Server error:", err);
  res.status(err.status || 500).json({ 
    message: err.message || "Internal server error",
    error: err.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  testDatabaseConnection();
});

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});
