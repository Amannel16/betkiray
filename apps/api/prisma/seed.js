"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const argon2 = __importStar(require("argon2"));
const prisma = new client_1.PrismaClient();
const SAMPLE_ROOMS = [
    {
        title: "Modern Furnished Studio in Bole",
        shortDescription: "Cozy and fully furnished studio apartment near Edna Mall with high-speed WiFi and 24/7 security.",
        description: "Spacious and modern studio apartment located in the prime Bole area. Features a comfortable queen-size bed, kitchenette with refrigerator and microwave, clean private bathroom with instant water heater, continuous water supply with reserve tank, backup generator, and 24/7 security guards.",
        size: 35,
        roomsCount: 1,
        bathrooms: 1,
        price: 18000,
        city: "Addis Ababa",
        area: "Bole",
        facilities: ["WiFi", "Furnished", "Water Heater", "Security", "Kitchen"],
        isFeatured: true,
        latitude: 9.0012,
        longitude: 38.7845,
        images: [
            { url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200", description: "Living area and bed", displayOrder: 0 },
            { url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200", description: "Kitchenette", displayOrder: 1 }
        ]
    },
    {
        title: "2-Bedroom Luxury Suite in Kazanchis",
        shortDescription: "Elegant 2-bedroom suite walking distance to UNECA and luxury hotels.",
        description: "High-end 2-bedroom apartment situated in central Kazanchis. Includes modern appliances, balconies with city skyline views, dedicated covered parking, elevator, and fitness center access.",
        size: 78,
        roomsCount: 2,
        bathrooms: 2,
        price: 35000,
        city: "Addis Ababa",
        area: "Kazanchis",
        facilities: ["WiFi", "Air Conditioning", "Parking", "Kitchen", "Washing Machine", "Water Heater", "Furnished", "Balcony", "Security", "Gym Access"],
        isFeatured: true,
        latitude: 9.0182,
        longitude: 38.7684,
        images: [
            { url: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200", description: "Living room", displayOrder: 0 },
            { url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200", description: "Master bedroom", displayOrder: 1 }
        ]
    },
    {
        title: "Affordable Single Room near CMC",
        shortDescription: "Quiet and budget-friendly private room in a shared compound near light rail station.",
        description: "Well-maintained single room in a secure family compound. Safe neighborhood, private entrance, shared bathroom with clean facilities, shared kitchen, water reserve, and quiet study environment.",
        size: 18,
        roomsCount: 1,
        bathrooms: 1,
        price: 7500,
        city: "Addis Ababa",
        area: "CMC",
        facilities: ["WiFi", "Water Heater", "Security", "Utilities Included"],
        isFeatured: false,
        latitude: 9.0234,
        longitude: 38.8341,
        images: [
            { url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200", description: "Bedroom overview", displayOrder: 0 }
        ]
    },
    {
        title: "Spacious Master Bedroom in Sarbet",
        shortDescription: "Bright master bedroom with attached bathroom near African Union.",
        description: "Large master bedroom with en-suite bathroom, large wardrobe, wooden floors, sunny balcony, and secure car parking inside compound.",
        size: 28,
        roomsCount: 1,
        bathrooms: 1,
        price: 14000,
        city: "Addis Ababa",
        area: "Sarbet",
        facilities: ["WiFi", "Parking", "Water Heater", "Balcony", "Security"],
        isFeatured: false,
        latitude: 8.9951,
        longitude: 38.7365,
        images: [
            { url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200", description: "Bedroom with balcony view", displayOrder: 0 }
        ]
    },
    {
        title: "Lake-view Room in Hawassa",
        shortDescription: "Peaceful room with lake view and private veranda.",
        description: "Charming room with scenic lake breeze in Hawassa. Fully tiled, high ceilings, private shower, garden access, and reliable utilities.",
        size: 24,
        roomsCount: 1,
        bathrooms: 1,
        price: 9000,
        city: "Hawassa",
        area: "Piazza",
        facilities: ["WiFi", "Parking", "Water Heater", "Furnished", "Balcony", "Pet Friendly"],
        isFeatured: false,
        latitude: 7.0504,
        longitude: 38.4955,
        images: [
            { url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200", description: "Room and veranda", displayOrder: 0 }
        ]
    }
];
async function main() {
    console.log("🌱 Starting Betkiray database seed...");
    // Hash sample passwords using Argon2id
    const adminPasswordHash = await argon2.hash("AdminPass123!", { type: argon2.argon2id });
    const ownerPasswordHash = await argon2.hash("OwnerPass123!", { type: argon2.argon2id });
    const renterPasswordHash = await argon2.hash("RenterPass123!", { type: argon2.argon2id });
    // 1. Seed Admin User
    const admin = await prisma.user.upsert({
        where: { email: "admin@betkiray.com" },
        update: {},
        create: {
            email: "admin@betkiray.com",
            passwordHash: adminPasswordHash,
            name: "Platform Administrator",
            phone: "+251911000001",
            phoneVerified: true,
            status: client_1.ApprovalStatus.APPROVED,
            referralCode: "YBADMIN1",
            roles: {
                create: [{ role: client_1.AppRole.ADMIN }, { role: client_1.AppRole.OWNER }, { role: client_1.AppRole.RENTER }]
            },
            notificationPreference: {
                create: {}
            }
        }
    });
    console.log(`✅ Admin created: ${admin.email}`);
    // 2. Seed Approved Owner User
    const owner = await prisma.user.upsert({
        where: { email: "owner@betkiray.com" },
        update: {},
        create: {
            email: "owner@betkiray.com",
            passwordHash: ownerPasswordHash,
            name: "Dawit Haile",
            phone: "+251911223344",
            phoneVerified: true,
            status: client_1.ApprovalStatus.APPROVED,
            referralCode: "DAWIT26",
            roles: {
                create: [{ role: client_1.AppRole.OWNER }]
            },
            notificationPreference: {
                create: {}
            }
        }
    });
    console.log(`✅ Owner created: ${owner.email}`);
    // 3. Seed Approved Renter User
    const renter = await prisma.user.upsert({
        where: { email: "renter@betkiray.com" },
        update: {},
        create: {
            email: "renter@betkiray.com",
            passwordHash: renterPasswordHash,
            name: "Sara Bekele",
            phone: "+251922334455",
            phoneVerified: true,
            status: client_1.ApprovalStatus.APPROVED,
            referralCode: "SARA2026",
            referredById: owner.id,
            roles: {
                create: [{ role: client_1.AppRole.RENTER }]
            },
            notificationPreference: {
                create: {}
            }
        }
    });
    console.log(`✅ Renter created: ${renter.email}`);
    // 4. Seed Pending Owner User (to test admin approval workflow)
    const pendingOwner = await prisma.user.upsert({
        where: { email: "pending.owner@betkiray.com" },
        update: {},
        create: {
            email: "pending.owner@betkiray.com",
            passwordHash: ownerPasswordHash,
            name: "Tewodros Kassahun",
            phone: "+251933445566",
            phoneVerified: false,
            status: client_1.ApprovalStatus.PENDING,
            referralCode: "TEDDY26",
            roles: {
                create: [{ role: client_1.AppRole.OWNER }]
            },
            notificationPreference: {
                create: {}
            }
        }
    });
    console.log(`✅ Pending Owner created: ${pendingOwner.email}`);
    // 5. Seed Initial Reward Credits
    await prisma.rewardCredit.createMany({
        data: [
            {
                userId: owner.id,
                rewardType: "boost_credit_days",
                amount: 7,
                reason: "Initial referral reward",
                consumed: false
            },
            {
                userId: renter.id,
                rewardType: "boost_credit_days",
                amount: 7,
                reason: "Welcome referral credit",
                consumed: false
            }
        ],
        skipDuplicates: true
    });
    // 6. Seed Sample Rooms
    for (const r of SAMPLE_ROOMS) {
        const existingRoom = await prisma.room.findFirst({
            where: { title: r.title, ownerId: owner.id }
        });
        if (!existingRoom) {
            await prisma.room.create({
                data: {
                    title: r.title,
                    shortDescription: r.shortDescription,
                    description: r.description,
                    size: r.size,
                    roomsCount: r.roomsCount,
                    bathrooms: r.bathrooms,
                    price: r.price,
                    city: r.city,
                    area: r.area,
                    facilities: r.facilities,
                    isAvailable: true,
                    status: client_1.ApprovalStatus.APPROVED,
                    isFeatured: r.isFeatured,
                    latitude: r.latitude,
                    longitude: r.longitude,
                    ownerId: owner.id,
                    images: {
                        create: r.images.map((img) => ({
                            url: img.url,
                            description: img.description,
                            displayOrder: img.displayOrder
                        }))
                    }
                }
            });
            console.log(`  🏠 Room created: "${r.title}" (${r.city})`);
        }
    }
    // 7. Seed one Pending Room for approval workflow
    const pendingTitle = "Cozy Room near Piassa (Pending Review)";
    const existingPending = await prisma.room.findFirst({ where: { title: pendingTitle } });
    if (!existingPending) {
        await prisma.room.create({
            data: {
                title: pendingTitle,
                shortDescription: "Quiet room in historical Piassa district awaiting review.",
                description: "Cozy room near historical landmarks in Piassa with fast internet and water heater.",
                size: 20,
                roomsCount: 1,
                bathrooms: 1,
                price: 8500,
                city: "Addis Ababa",
                area: "Piassa",
                facilities: ["WiFi", "Water Heater"],
                isAvailable: true,
                status: client_1.ApprovalStatus.PENDING,
                isFeatured: false,
                ownerId: owner.id,
                images: {
                    create: [
                        {
                            url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200",
                            description: "Piassa room view",
                            displayOrder: 0
                        }
                    ]
                }
            }
        });
        console.log(`  ⏳ Pending Room created: "${pendingTitle}"`);
    }
    console.log("🎉 Database seeding completed successfully!");
}
main()
    .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
