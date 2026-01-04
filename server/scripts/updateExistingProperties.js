// Script to update existing properties with fake owner data
// Run with: node server/scripts/updateExistingProperties.js

import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '../.env') });

const prisma = new PrismaClient();

// Fake owner data generator
const fakeOwners = [
  { name: "John Smith", email: "john.smith@example.com", phone: "+1-555-0101" },
  { name: "Sarah Johnson", email: "sarah.johnson@example.com", phone: "+1-555-0102" },
  { name: "Michael Brown", email: "michael.brown@example.com", phone: "+1-555-0103" },
  { name: "Emily Davis", email: "emily.davis@example.com", phone: "+1-555-0104" },
  { name: "David Wilson", email: "david.wilson@example.com", phone: "+1-555-0105" },
  { name: "Jessica Martinez", email: "jessica.martinez@example.com", phone: "+1-555-0106" },
  { name: "Robert Taylor", email: "robert.taylor@example.com", phone: "+1-555-0107" },
  { name: "Amanda Anderson", email: "amanda.anderson@example.com", phone: "+1-555-0108" },
];

async function updateExistingProperties() {
  try {
    console.log("🔄 Connecting to database...");
    await prisma.$connect();
    console.log("✅ Connected to database");

    // Get all properties without owner data
    const properties = await prisma.residency.findMany({
      where: {
        OR: [
          { ownerName: null },
          { ownerEmail: null },
          { ownerPhone: null },
        ]
      }
    });

    console.log(`📋 Found ${properties.length} properties to update`);

    if (properties.length === 0) {
      console.log("✅ All properties already have owner data");
      return;
    }

    // Update each property with fake owner data
    for (let i = 0; i < properties.length; i++) {
      const property = properties[i];
      const fakeOwner = fakeOwners[i % fakeOwners.length];

      await prisma.residency.update({
        where: { id: property.id },
        data: {
          ownerName: fakeOwner.name,
          ownerEmail: fakeOwner.email,
          ownerPhone: fakeOwner.phone,
        }
      });

      console.log(`✅ Updated property "${property.title}" with owner: ${fakeOwner.name}`);
    }

    console.log(`\n🎉 Successfully updated ${properties.length} properties with fake owner data!`);

  } catch (error) {
    console.error("❌ Error updating properties:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
    console.log("🔌 Disconnected from database");
  }
}

// Run the script
updateExistingProperties()
  .then(() => {
    console.log("✅ Script completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });

