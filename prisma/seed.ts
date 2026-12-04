import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_ACCOUNTS,
  SEED_AUDIT_LOGS,
  SEED_PROPERTIES,
  SEED_THREADS,
} from "../src/lib/data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Bela Homes & Innovations PostgreSQL database...");

  // 1. Seed Users (with salted bcrypt hashes — cost factor 12)
  const userMap = new Map<string, string>();
  for (const acc of DEFAULT_ACCOUNTS) {
    const passwordHash = await bcrypt.hash(acc.password, 12);
    const user = await prisma.user.upsert({
      where: { email: acc.email.toLowerCase() },
      update: {
        name: acc.name,
        role: acc.role,
        title: acc.title,
      },
      create: {
        name: acc.name,
        email: acc.email.toLowerCase(),
        passwordHash,
        role: acc.role,
        title: acc.title,
      },
    });
    userMap.set(acc.email.toLowerCase(), user.id);
  }

  const staffId = userMap.get("staff@belahomes.ng") ?? null;
  const clientId = userMap.get("client@belahomes.ng") ?? null;

  // 2. Seed Properties
  for (const prop of SEED_PROPERTIES) {
    await prisma.property.upsert({
      where: { id: prop.id },
      update: {},
      create: {
        id: prop.id,
        title: prop.title,
        listingType: prop.listingType,
        category: prop.category,
        price: BigInt(Math.round(prop.price)),
        pricePeriod: prop.pricePeriod,
        city: prop.city,
        neighborhood: prop.neighborhood,
        address: prop.address,
        lat: prop.lat,
        lng: prop.lng,
        bedrooms: prop.bedrooms,
        bathrooms: prop.bathrooms,
        areaSqft: prop.areaSqft,
        availability: prop.availability,
        verificationStatus: prop.verificationStatus,
        verifiedBy: prop.verifiedBy,
        verifiedAt: prop.verifiedAt ? new Date(prop.verifiedAt) : null,
        verificationNote: prop.verificationNote,
        images: prop.images,
        amenities: prop.amenities,
        description: prop.description,
        landlordName: prop.landlordName,
        landlordVerified: prop.landlordVerified,
        createdAt: new Date(prop.createdAt),
        createdBy: prop.createdBy,
        ownerId: staffId,
      },
    });
  }

  // 3. Seed Saved Property for Demo Client
  if (clientId) {
    await prisma.savedProperty.upsert({
      where: {
        userId_propertyId: {
          userId: clientId,
          propertyId: "BH-102",
        },
      },
      update: {},
      create: {
        userId: clientId,
        propertyId: "BH-102",
      },
    });
  }

  // 4. Seed Chat Threads & Messages
  const existingThreads = await prisma.chatThread.count();
  if (existingThreads === 0) {
    for (const thread of SEED_THREADS) {
      await prisma.chatThread.create({
        data: {
          userId: clientId,
          propertyId: thread.propertyId,
          propertyTitle: thread.propertyTitle,
          neighborhood: thread.neighborhood,
          contactName: thread.contactName,
          contactRole: thread.contactRole,
          verified: thread.verified,
          messages: {
            create: thread.messages.map((m) => ({
              sender: m.sender,
              text: m.text,
            })),
          },
        },
      });
    }
  }

  // 5. Seed Audit Logs
  const existingLogs = await prisma.auditLog.count();
  if (existingLogs === 0) {
    await prisma.auditLog.createMany({
      data: SEED_AUDIT_LOGS.map((l) => ({
        timestamp: new Date(l.timestamp),
        actor: l.actor,
        role: l.role,
        action: l.action,
        propertyId: l.propertyId,
        details: l.details,
      })),
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
