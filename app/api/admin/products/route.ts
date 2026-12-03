// app/api/admin/products/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { z } from "zod";
import { ProductStatus, GarmentType, Gender } from "@prisma/client";

// Validación de los datos (sin price en las variantes)
const productSchema = z.object({
  name: z.string().min(3),
  slug: z.string().min(3),
  description: z.string().min(10),
  garmentType: z.nativeEnum(GarmentType),
  gender: z.nativeEnum(Gender),
  fabric: z.string().min(2),
  basePrice: z.number().int().nonnegative(),
  status: z.nativeEnum(ProductStatus),
  imageUrl: z.string().url().optional().or(z.literal("")),
  variants: z.array(
    z.object({
      size: z.string(),
      color: z.string(),
      sku: z.string(),
      stock: z.number().int().nonnegative(),
    })
  ).min(1, "Debe haber al menos una variante"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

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
          fabric: input.fabric,
          basePrice: input.basePrice,
          status: input.status,
          images: input.imageUrl ? {
            create: [{ url: input.imageUrl, position: 0 }]
          } : undefined,
          variants: {
            create: input.variants.map((v) => ({
              sku: v.sku,
              size: v.size,
              color: v.color,
              price: input.basePrice, // <-- Usa el precio del producto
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

    const body = await req.json();
    const { id, ...data } = body;
    
    if (!id) return bad("Falta el ID del producto");
    
    const input = productSchema.parse(data);

    const product = await prisma.$transaction(async (tx) => {
      // 1. Actualizamos el producto
      const updatedProduct = await tx.product.update({
        where: { id },
        data: {
          name: input.name,
          slug: input.slug,
          description: input.description,
          garmentType: input.garmentType,
          gender: input.gender,
          fabric: input.fabric,
          basePrice: input.basePrice,
          status: input.status,
        },
      });

      // 2. Actualizamos la imagen
      if (input.imageUrl) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.create({
          data: { productId: id, url: input.imageUrl, position: 0 },
        });
      }

      // 3. Sincronizamos variantes
      await tx.variant.deleteMany({ where: { productId: id } });
      
      await tx.variant.createMany({
        data: input.variants.map((v) => ({
          productId: id,
          sku: v.sku,
          size: v.size,
          color: v.color,
          price: input.basePrice, // <-- Usa el precio del producto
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