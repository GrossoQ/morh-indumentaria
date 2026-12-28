// prisma/seed.ts
// ============================================================
// Seed con 6 modelos de ambo, talles XS–XXXL, varios colores.
// Genera Products (JACKET/PANTS/CAP), Variants, Bundles, admin user,
// settings y cupón de ejemplo.
// ============================================================

import { PrismaClient, GarmentType, Gender, BundleType, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ---------- Helpers ----------

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;

type ColorDef = { name: string; hex: string };

const COLORS: ColorDef[] = [
  { name: "Blanco", hex: "#FFFFFF" },
  { name: "Celeste", hex: "#7EC8E3" },
  { name: "Verde Quirúrgico", hex: "#2E8B57" },
  { name: "Gris", hex: "#9CA3AF" },
  { name: "Azul Marino", hex: "#1E3A5F" },
];

// Precio base en centavos. Ej: 4599000 = $45.990,00
const PRICE = {
  JACKET: 4599000,
  PANTS: 3899000,
  CAP: 890000,
} as const;

const MODEL_TEMPLATES = [
  {
    modelGroup: "classic-antifluido",
    name: "Ambo Classic Antifluido",
    description:
      "Ambo médico clásico en tela antifluido de alta calidad. Ideal para uso hospitalario y clínicas. Chaqueta con cierre, pantalón recto con elástico y cofia coordinada.",
    fabric: "Antifluido",
    line: "Classic",
    gender: Gender.UNISEX,
    colors: ["Blanco", "Celeste", "Verde Quirúrgico"],
    installments: 6,
  },
  {
    modelGroup: "comfort-spandex",
    name: "Ambo Comfort Spandex",
    description:
      "Ambo con spandex para máxima elasticidad y confort durante jornadas largas. Tejido liviano, transpirable y de secado rápido.",
    fabric: "Spandex",
    line: "Comfort",
    gender: Gender.FEMENINO,
    colors: ["Blanco", "Gris", "Celeste"],
    installments: 6,
  },
  {
    modelGroup: "premium-arciel",
    name: "Ambo Premium Arciel",
    description:
      "Tela Arciel premium, resistente a líquidos y de tacto suave. Confección reforzada en costuras para uso intensivo.",
    fabric: "Arciel",
    line: "Premium",
    gender: Gender.UNISEX,
    colors: ["Blanco", "Azul Marino", "Verde Quirúrgico"],
    installments: 9,
  },
  {
    modelGroup: "slim-mujer",
    name: "Ambo Slim Fit Mujer",
    description:
      "Corte entallado pensado para la silueta femenina. Chaqueta cruzada y pantalón con pinzas. Tela antifluido liviana.",
    fabric: "Antifluido",
    line: "Slim",
    gender: Gender.FEMENINO,
    colors: ["Blanco", "Celeste", "Gris"],
    installments: 6,
  },
  {
    modelGroup: "pro-hombre",
    name: "Ambo Pro Hombre",
    description:
      "Diseño masculino con hombros estructurados y pantalón con bolsillos cargo. Tela antifluido de gramaje medio.",
    fabric: "Antifluido",
    line: "Pro",
    gender: Gender.MASCULINO,
    colors: ["Blanco", "Azul Marino", "Verde Quirúrgico"],
    installments: 6,
  },
  {
    modelGroup: "kids-pediatric",
    name: "Ambo Pediatric Infantil",
    description:
      "Ambo infantil con estampas divertidas y tela suave. Ideal para pediatría y guarderías. Incluye cofia coordinada.",
    fabric: "Algodón",
    line: "Pediatric",
    gender: Gender.UNISEX,
    colors: ["Celeste", "Blanco", "Gris"],
    installments: 3,
  },
] as const;

// ---------- Seed principal ----------

async function main() {
  console.log("🌱 Iniciando seed...");

  // 1) Settings singleton
  await prisma.storeSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      businessName: "Ambos Médicos",
      transferDiscountPct: 10,
      defaultInstallments: 6,
      freeShippingThreshold: 8000000, // $80.000
    },
  });
  console.log("  ✓ StoreSettings");

  // 2) Admin + vendedor
const adminPass = await bcrypt.hash("admin1234", 10);
const sellerPass = await bcrypt.hash("seller1234", 10);

  await prisma.user.upsert({
    where: { email: "admin@ambosmedicos.com.ar" },
    update: {},
    create: {
      email: "admin@ambosmedicos.com.ar",
      name: "Admin",
      passwordHash: adminPass,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "vendedor@ambosmedicos.com.ar" },
    update: {},
    create: {
      email: "vendedor@ambosmedicos.com.ar",
      name: "Vendedor",
      passwordHash: sellerPass,
      role: Role.SELLER,
    },
  });
  console.log("  ✓ Usuarios admin/vendedor");

  // 3) Cupón de ejemplo
  await prisma.coupon.upsert({
    where: { code: "BIENVENIDO10" },
    update: {},
    create: {
      code: "BIENVENIDO10",
      type: "PERCENT",
      value: 10,
      minSubtotal: 5000000,
      active: true,
      maxUses: 100,
    },
  });
  console.log("  ✓ Cupón BIENVENIDO10");

  // 4) Recorrer modelos
  for (const tpl of MODEL_TEMPLATES) {
    // 4a) Crear los 3 Products del modelo
    const jacket = await upsertProduct({
      modelGroup: tpl.modelGroup,
      garmentType: GarmentType.JACKET,
      name: `${tpl.name} — Chaqueta`,
      slug: `${tpl.modelGroup}-chaqueta`,
      basePrice: PRICE.JACKET,
      tpl,
    });
    const pants = await upsertProduct({
      modelGroup: tpl.modelGroup,
      garmentType: GarmentType.PANTS,
      name: `${tpl.name} — Pantalón`,
      slug: `${tpl.modelGroup}-pantalon`,
      basePrice: PRICE.PANTS,
      tpl,
    });
    const cap = await upsertProduct({
      modelGroup: tpl.modelGroup,
      garmentType: GarmentType.CAP,
      name: `${tpl.name} — Cofia`,
      slug: `${tpl.modelGroup}-cofia`,
      basePrice: PRICE.CAP,
      tpl,
    });

    // 4b) Variantes para cada Product
    for (const product of [jacket, pants, cap]) {
      const basePrice =
        product.garmentType === GarmentType.JACKET
          ? PRICE.JACKET
          : product.garmentType === GarmentType.PANTS
            ? PRICE.PANTS
            : PRICE.CAP;

      for (const colorName of tpl.colors) {
        const colorDef = COLORS.find((c) => c.name === colorName)!;
        for (const size of SIZES) {
          // La cofia: talles reducidos (S, M, L) tienen más sentido, pero
          // para simplificar creamos todos y dejamos stock 0 en algunos.
          const sku = `${tpl.modelGroup}-${product.garmentType}-${size}-${colorName
            .replace(/\s+/g, "")
            .toLowerCase()}`;

          // Stock aleatorio-ish determinístico para que el seed sea reproducible
          const stock =
            product.garmentType === GarmentType.CAP
              ? size === "XS" || size === "XXXL"
                ? 0
                : 8
              : size === "XS" || size === "XXXL"
                ? 3
                : 12;

          await prisma.variant.upsert({
            where: { sku },
            update: {},
            create: {
              productId: product.id,
              sku,
              size,
              color: colorName,
              colorHex: colorDef.hex,
              price: basePrice,
              stock,
              minStock: 2,
              weight:
                product.garmentType === GarmentType.JACKET
                  ? 400
                  : product.garmentType === GarmentType.PANTS
                    ? 350
                    : 80,
            },
          });
        }
      }
    }

    // 4c) Bundles: JACKET_PANTS y FULL_SET
    await prisma.bundle.upsert({
      where: {
        jacketId_pantsId_type: {
          jacketId: jacket.id,
          pantsId: pants.id,
          type: BundleType.JACKET_PANTS,
        },
      },
      update: {},
      create: {
        type: BundleType.JACKET_PANTS,
        jacketId: jacket.id,
        pantsId: pants.id,
        capId: null,
        discountPct: 10,
        active: true,
      },
    });

    await prisma.bundle.upsert({
      where: {
        jacketId_pantsId_type: {
          jacketId: jacket.id,
          pantsId: pants.id,
          type: BundleType.FULL_SET,
        },
      },
      update: {},
      create: {
        type: BundleType.FULL_SET,
        jacketId: jacket.id,
        pantsId: pants.id,
        capId: cap.id,
        discountPct: 15,
        active: true,
      },
    });

    console.log(`  ✓ Modelo ${tpl.modelGroup}`);
  }

  // 5) Imágenes placeholder (usamos placehold.co para que se vea algo en dev)
  const products = await prisma.product.findMany();
  for (const p of products) {
    const existing = await prisma.productImage.count({ where: { productId: p.id } });
    if (existing > 0) continue;

    const label = encodeURIComponent(p.name.split("—")[1]?.trim() ?? p.name);
    const color = p.garmentType === GarmentType.JACKET ? "7EC8E3" : p.garmentType === GarmentType.PANTS ? "2E8B57" : "FFFFFF";

    await prisma.productImage.createMany({
      data: [
        {
          productId: p.id,
          url: `https://placehold.co/800x800/${color}/1E3A5F?text=${label}`,
          alt: p.name,
          position: 0,
        },
        {
          productId: p.id,
          url: `https://placehold.co/800x800/E5E7EB/1E3A5F?text=${label}+2`,
          alt: `${p.name} vista 2`,
          position: 1,
        },
        {
          productId: p.id,
          url: `https://placehold.co/800x800/F9FAFB/1E3A5F?text=${label}+3`,
          alt: `${p.name} vista 3`,
          position: 2,
        },
      ],
    });
  }

  console.log("✅ Seed completado.");
}

// ---------- Upsert product helper ----------

async function upsertProduct(args: {
  modelGroup: string;
  garmentType: GarmentType;
  name: string;
  slug: string;
  basePrice: number;
  tpl: (typeof MODEL_TEMPLATES)[number];
}) {
  const { modelGroup, garmentType, name, slug, basePrice, tpl } = args;
  return prisma.product.upsert({
    where: { slug },
    update: {},
    create: {
      slug,
      name,
      description: tpl.description,
      shortDesc: tpl.description.slice(0, 120) + "…",
      modelGroup,
      garmentType,
      gender: tpl.gender,
      fabric: tpl.fabric,
      line: tpl.line,
      status: "ACTIVE",
      basePrice,
      installments: tpl.installments,
      metaTitle: name,
      metaDescription: tpl.description.slice(0, 160),
    },
  });
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });