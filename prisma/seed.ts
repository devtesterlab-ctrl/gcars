import {
  Currency,
  FuelType,
  Plan,
  Prisma,
  PrismaClient,
  Role,
  Transmission,
  VehicleStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "demo1234";
type VehicleSeed = Omit<Prisma.VehicleUncheckedCreateInput, "tenantId" | "order">;

interface TenantSeed {
  tenant: Prisma.TenantCreateInput;
  owner: { email: string; name: string };
  vehicles: VehicleSeed[];
}

const seeds: TenantSeed[] = [
  {
    tenant: {
      name: "Palermo Autos",
      slug: "palermo-autos",
      primaryColor: "#B80F0A",
      whatsappNumber: "+5491155550101",
      address: "Av. Juan B. Justo 1850",
      city: "Buenos Aires",
      instagramHandle: "palermoautos",
      plan: Plan.STARTER,
      onboardingCompleted: true,
    },
    owner: { email: "owner@palermoautos.demo", name: "Martín Gómez" },
    vehicles: [
      {
        brand: "Toyota", model: "Corolla", version: "XEI 2.0 CVT", year: 2021, mileage: 48500,
        price: 22900, currency: Currency.USD, transmission: Transmission.AUTOMATIC, fuelType: FuelType.NAFTA,
        color: "Gris Plata", description: "Único dueño, service oficial al día. Excelente estado.",
        features: ["Control de crucero", "Cámara de retroceso", "Climatizador", "Apple CarPlay"],
        status: VehicleStatus.AVAILABLE, isFeatured: true,
      },
      {
        brand: "Volkswagen", model: "Polo", version: "Highline 1.6 MSI", year: 2019, mileage: 62000,
        price: 17800000, currency: Currency.ARS, transmission: Transmission.MANUAL, fuelType: FuelType.NAFTA,
        color: "Blanco", description: "Muy cuidado, cubiertas nuevas.",
        features: ["Aire acondicionado", "Pantalla multimedia", "Sensores traseros"],
        status: VehicleStatus.AVAILABLE, isFeatured: false,
      },
      {
        brand: "Ford", model: "Ranger", version: "XLT 3.2 4x4", year: 2018, mileage: 112000,
        price: 28500, currency: Currency.USD, transmission: Transmission.MANUAL, fuelType: FuelType.DIESEL,
        color: "Negro", description: "Con cubre caja y estribos. Papeles al día.",
        features: ["4x4", "Control de tracción", "Bluetooth"],
        status: VehicleStatus.RESERVED, isFeatured: false,
      },
      {
        brand: "Renault", model: "Sandero", version: "Stepway 1.6", year: 2017, mileage: 91000,
        price: 11900000, currency: Currency.ARS, transmission: Transmission.MANUAL, fuelType: FuelType.GNC,
        color: "Rojo", description: "En preparación: pulido y service.",
        features: ["Equipo de GNC 5ta generación", "Aire acondicionado"],
        status: VehicleStatus.PREPARATION, isFeatured: false,
      },
    ],
  },
  {
    tenant: {
      name: "Sur Motors",
      slug: "sur-motors",
      customDomain: "sur-motors.test",
      primaryColor: "#0F766E",
      whatsappNumber: "+5491155550202",
      address: "Av. Hipólito Yrigoyen 4200",
      city: "Lanús",
      instagramHandle: "surmotors.ok",
      plan: Plan.PRO,
      onboardingCompleted: true,
    },
    owner: { email: "owner@sursmotors.demo", name: "Valeria Núñez" },
    vehicles: [
      {
        brand: "Fiat", model: "Cronos", version: "Drive 1.3", year: 2022, mileage: 34000,
        price: 19500000, currency: Currency.ARS, transmission: Transmission.MANUAL, fuelType: FuelType.NAFTA,
        color: "Blanco", description: "Impecable, ideal para uso diario o app.",
        features: ["Aire acondicionado", "Dirección asistida", "Multimedia 7\""],
        status: VehicleStatus.AVAILABLE, isFeatured: false,
      },
      {
        brand: "Chevrolet", model: "Cruze", version: "LTZ 1.4T AT", year: 2018, mileage: 77000,
        price: 15900, currency: Currency.USD, transmission: Transmission.AUTOMATIC, fuelType: FuelType.NAFTA,
        color: "Azul", description: "Full, con cuero y techo solar.",
        features: ["Techo solar", "Asientos de cuero", "Control de crucero", "Sensores"],
        status: VehicleStatus.AVAILABLE, isFeatured: true,
      },
      {
        brand: "Peugeot", model: "208", version: "Allure 1.6", year: 2020, mileage: 56000,
        price: 16200000, currency: Currency.ARS, transmission: Transmission.MANUAL, fuelType: FuelType.NAFTA,
        color: "Gris", description: "Vendido la semana pasada.",
        features: ["i-Cockpit", "Aire acondicionado"],
        status: VehicleStatus.SOLD, isFeatured: false,
      },
      {
        brand: "Toyota", model: "Corolla Cross", version: "XEI Hybrid", year: 2023, mileage: 21000,
        price: 31500, currency: Currency.USD, transmission: Transmission.AUTOMATIC, fuelType: FuelType.HYBRID,
        color: "Negro", description: "Híbrido, consumo mínimo. Garantía oficial vigente.",
        features: ["Híbrido", "Cámara 360", "Control de crucero adaptativo", "Carga inalámbrica"],
        status: VehicleStatus.AVAILABLE, isFeatured: true,
      },
    ],
  },
];

async function seedTenant(seed: TenantSeed, passwordHash: string): Promise<void> {
  const tenant = await prisma.tenant.create({ data: seed.tenant });

  const owner = await prisma.user.create({
    data: { email: seed.owner.email, name: seed.owner.name, passwordHash, role: Role.OWNER, tenantId: tenant.id },
  });

  const vehicleIds: string[] = [];
  for (const [index, vehicle] of seed.vehicles.entries()) {
    const created = await prisma.vehicle.create({
      data: { ...vehicle, tenantId: tenant.id, order: index },
    });
    vehicleIds.push(created.id);

    await prisma.vehicleImage.createMany({
      data: [0, 1].map((n) => ({
        vehicleId: created.id,
        tenantId: tenant.id,
        url: `https://picsum.photos/seed/${tenant.slug}-${index}-${n}/1200/800`,
        key: `tenants/${tenant.id}/vehicles/${created.id}/seed-${n}.webp`,
        isCover: n === 0,
        order: n,
      })),
    });
  }
}

async function main(): Promise<void> {
  const slugs = seeds.map((s) => s.tenant.slug);
  await prisma.tenant.deleteMany({ where: { slug: { in: slugs } } });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  for (const seed of seeds) {
    await seedTenant(seed, passwordHash);
  }

  console.log("Seed OK");
  for (const seed of seeds) {
    console.log(`- ${seed.tenant.name}: ${seed.owner.email} / ${DEMO_PASSWORD}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
