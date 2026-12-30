// app/api/admin/products/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { z } from "zod";
import { ProductStatus, GarmentType, Gender, Pattern } from "@prisma/client";

const ALLOWED_ROLES = ["ADMIN", "SELLER"];

const productSchema = z.object({
  name: z.string().min(3),
  slug: z.string().min(3),
  description: z.string().min(10),
  garmentType: z.nativeEnum(GarmentType),
  gender: z.nativeEnum(Gender),
  pattern: z.nativeEnum(Pattern).optional(),
  fabric: z.string().min(2),
  basePrice: z.number().int().nonnegative(),
  saleEndsAt: z.string().nullable().optional(),
  salePct: z.number().int().nonnegative().nullable().optional(),
  status: z.nativeEnum(ProductStatus),
  imageUrl: z.string().url().optional().or(z.literal("")),
  variants: z.array(
    z.object({
      size: z.string(),
      color: z.string(),
      salePct: z.number().int().nonnegative().nullable().optional(),
      sku: z.string(),
      stock: z.number().int().nonnegative(),
      contextura: z.string().optional(), // <-- Este se queda
    })
  ).min(1, "Debe haber al menos una variante"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !ALLOWED_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const body = await req.json();
    const input = productSchema.parse(body);

    const product = await prisma.$transaction(async (tx) => {
      const newProduct = await tx.product.create({
        data: {
          name: input.name,
          slug: input.slug,
          description: input.description,
          modelGroup: input.slug,
          garmentType: input.garmentType,
          gender: input.gender,
          pattern: input.pattern || Pattern.ESTAMPADO,
          fabric: input.fabric,
          basePrice: input.basePrice,
          saleEndsAt: input.saleEndsAt ? new Date(input.saleEndsAt) : null,
          salePct: input.salePct || null,
          status: input.status,
          images: input.imageUrl ? {
            create: [{ url: input.imageUrl, position: 0 }]
          } : undefined,
          variants: {
            create: input.variants.map((v) => ({
              sku: v.sku,
              size: v.size,
              color: v.color,
              contextura: v.contextura || "UNISEX",
              salePct: v.salePct || null,
              price: input.basePrice,
              stock: v.stock,
            })),
          },
        },
        include: {
          variants: true,
          images: true,
        },
      });

      return newProduct;
    });

    return ok(product, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !ALLOWED_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const { ids } = await req.json();

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return bad("Se requiere un array de IDs válido");
    }

    await prisma.product.deleteMany({
      where: {
        id: { in: ids }
      }
    });

    return ok({ success: true, deletedCount: ids.length });
  } catch (err) {
    return handleError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !ALLOWED_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const body = await req.json();
    const { id, ...data } = body;
    
    if (!id) return bad("Falta el ID del producto");
    
    const input = productSchema.parse(data);

    const product = await prisma.$transaction(async (tx) => {
      const updatedProduct = await tx.product.update({
        where: { id },
        data: {
          name: input.name,
          slug: input.slug,
          description: input.description,
          garmentType: input.garmentType,
          gender: input.gender,
          ...(input.pattern ? { pattern: input.pattern } : {}),
          fabric: input.fabric,
          basePrice: input.basePrice,
          salePct: input.salePct || null,
          status: input.status,
        },
      });

      if (input.imageUrl) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.create({
          data: { productId: id, url: input.imageUrl, position: 0 },
        });
      }

      await tx.variant.deleteMany({ where: { productId: id } });
      
      await tx.variant.createMany({
        data: input.variants.map((v) => ({
          productId: id,
          sku: v.sku,
          size: v.size,
          color: v.color,
          contextura: v.contextura || "UNISEX",
          price: input.basePrice,
          salePct: v.salePct || null,
          stock: v.stock,
        })),
      });

      return updatedProduct;
    });

    return ok(product);
  } catch (err) {
    return handleError(err);
  }
}