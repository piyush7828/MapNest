import asyncHandler from "express-async-handler";

import { prisma } from "../config/prismaConfig.js";

export const createResidency = asyncHandler(async (req, res) => {
  // Handle both req.body.data and req.body directly (JavaScript format)
  const requestData = req.body.data || req.body;
  
  const {
    title,
    description,
    price,
    address,
    country,
    city,
    facilities,
    image,
    images,
    ownerName,
    ownerEmail,
    ownerPhone,
  } = requestData;

  console.log("📝 Creating property:", { title, city, country, address, ownerName });
  console.log("📦 Received data:", JSON.stringify(requestData, null, 2));
  
  // Validate required fields
  if (!title || !description || !address || !city || !country) {
    return res.status(400).json({ 
      message: "Missing required fields: title, description, address, city, and country are required",
      received: { 
        title: !!title, 
        description: !!description, 
        address: !!address, 
        city: !!city, 
        country: !!country 
      }
    });
  }

  if (!price || price < 0) {
    return res.status(400).json({ message: "Price must be a positive number" });
  }
  
  try {
    // Ensure database connection
    await prisma.$connect();
    
    // Create a simple user for the property (no email required)
    const defaultUser = await prisma.user.upsert({
      where: { email: "anonymous@mapnest.com" },
      update: {},
      create: {
        email: "anonymous@mapnest.com",
        name: "Anonymous User",
      }
    });

    // Ensure facilities is an object
    const facilitiesData = facilities && typeof facilities === 'object' 
      ? facilities 
      : { bedrooms: 0, parkings: 0, bathrooms: 0 };

    // Prepare images array - use images if provided, otherwise use image as single item
    // Images are base64 strings stored directly in MongoDB
    const imagesArray = images && Array.isArray(images) && images.length > 0 
      ? images 
      : (image && image !== "/hero-image.png" ? [image] : []);

    // Default image if no images provided
    const mainImage = imagesArray.length > 0 ? imagesArray[0] : "/hero-image.png";

    // Create unique address to avoid constraint conflicts
    const uniqueAddress = `${address}_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    const residency = await prisma.residency.create({
      data: {
        title: String(title),
        description: String(description),
        price: parseInt(price) || 0,
        address: String(uniqueAddress),
        country: String(country),
        city: String(city),
        facilities: facilitiesData,
        image: String(mainImage), // Main image (base64 or default)
        images: imagesArray.map(img => String(img)), // Array of base64 images
        ownerName: ownerName ? String(ownerName) : null,
        ownerEmail: ownerEmail ? String(ownerEmail) : null,
        ownerPhone: ownerPhone ? String(ownerPhone) : null,
        owner: { connect: { email: defaultUser.email } },
      },
    });

    console.log("✅ Property created successfully:", residency.id);
    res.status(200).json({ 
      message: "Residency created successfully", 
      residency 
    });
  } catch (err) {
    console.error("❌ Error creating property:", err);
    console.error("Error code:", err.code);
    console.error("Error message:", err.message);
    console.error("Error stack:", err.stack);
    
    // Check if it's a schema mismatch error (missing fields)
    if (err.message && (
      err.message.includes("Unknown arg") ||
      err.message.includes("Unknown field") ||
      err.message.includes("Argument") ||
      err.message.includes("ownerName") ||
      err.message.includes("ownerEmail") ||
      err.message.includes("ownerPhone")
    )) {
      return res.status(500).json({ 
        message: "Database schema needs to be updated. Please run: cd server && npx prisma generate && npx prisma db push",
        error: "Schema mismatch",
        details: err.message
      });
    }
    
    if (err.code === "P2002") {
      return res.status(400).json({ message: "A residency with this address already exists" });
    }
    
    // Check for connection errors
    if (err.message && (
      err.message.includes("connection") || 
      err.message.includes("No route to host") ||
      err.message.includes("DNS resolution") ||
      err.message.includes("ECONNREFUSED")
    )) {
      return res.status(503).json({ 
        message: "Database connection failed. Please check MongoDB Atlas settings.",
        error: "Connection error",
        details: err.message
      });
    }
    
    res.status(500).json({ 
      message: "Failed to create property",
      error: err.message,
      code: err.code || "UNKNOWN",
      details: err.stack
    });
  }
});

// function to get all the documents/residencies
export const getAllResidencies = asyncHandler(async (req, res) => {
  console.log("📡 Fetching all residencies...");
  try {
    // Test connection first
    await prisma.$connect();
    
    const residencies = await prisma.residency.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    
    console.log(`✅ Fetched ${residencies.length} residencies successfully`);
    if (residencies.length > 0) {
      console.log("Sample:", residencies[0].title);
    }
    
    res.status(200).json(residencies);
  } catch (error) {
    console.error("❌ Error fetching residencies:", error.message);
    console.error("Error details:", {
      code: error.code,
      name: error.name,
      message: error.message
    });
    
    // Check if it's a connection error
    const isConnectionError = error.message && (
      error.message.includes("connection") || 
      error.message.includes("No route to host") ||
      error.message.includes("DNS resolution") ||
      error.message.includes("ECONNREFUSED")
    );
    
    if (isConnectionError) {
      console.error("⚠️ MONGODB CONNECTION ISSUE:");
      console.error("   1. Check MongoDB Atlas Network Access - IP must be 'Active'");
      console.error("   2. Wait 3-5 minutes after IP becomes active");
      console.error("   3. Verify DATABASE_URL in .env file");
      console.error("   4. Try deleting and re-adding IP in MongoDB Atlas");
    }
    
    // Return empty array to prevent frontend crashes
    res.status(200).json([]);
  }
});

// function to get a specific document/residency
export const getResidency = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const residency = await prisma.residency.findUnique({
      where: { id },
    });
    res.send(residency);
  } catch (err) {
    throw new Error(err.message);
  }
});

// function to delete a residency
export const deleteResidency = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const residency = await prisma.residency.delete({
      where: { id },
    });
    console.log("✅ Property deleted successfully:", id);
    res.status(200).send({ message: "Residency deleted successfully", residency });
  } catch (err) {
    console.error("❌ Error deleting property:", err);
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Property not found" });
    }
    res.status(500).json({ 
      message: "Failed to delete property",
      error: err.message 
    });
  }
});

