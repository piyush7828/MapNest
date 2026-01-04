// Simple script to update existing properties with fake owner data
// Run with: node updateProperties.js

import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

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

async function updateProperties() {
  try {
    console.log("🔄 Connecting to database...");
    await prisma.$connect();
    
    const properties = await prisma.residency.findMany();
    console.log(`📋 Found ${properties.length} properties`);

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

      console.log(`✅ Updated "${property.title}" with owner: ${fakeOwner.name}`);
    }

    console.log(`\n🎉 Updated ${properties.length} properties!`);
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

updateProperties();

