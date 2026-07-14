import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/products : Récupérer tous les produits
export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        images: {
          orderBy: { sortOrder: "asc" },
        },
        specifications: true,
        category: true,
      },
    });

    // Reformater pour être compatible avec la structure du frontend d'origine
    const formattedProducts = products.map((p) => {
      const primaryImage = p.images.find((img) => img.isPrimary) || p.images[0];
      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        price: Number(p.salePrice),
        currency: p.currency,
        condition: p.condition,
        category: p.category.slug,
        image: primaryImage ? primaryImage.url : "",
        images: p.images.map((img) => img.url),
        storage: p.specifications.find((s) => s.key === "Stockage" || s.key === "Capacité")?.value,
        color: p.specifications.find((s) => s.key === "Couleur")?.value,
        isFeatured: p.isFeatured,
        inStock: p.status === "ACTIVE",
        stockCount: p.stockQuantity,
        description: p.description || "",
        specs: p.specifications.map((s) => ({ key: s.key, value: s.value })),
      };
    });

    return NextResponse.json(formattedProducts);
  } catch (error: any) {
    console.error("GET /api/products failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { z } from "zod";

const updateProductSchema = z.object({
  id: z.string().trim().min(1, "Product ID required"),
  price: z.number().nonnegative().optional(),
  stockQuantity: z.number().int().nonnegative().optional(),
  image: z.string().optional().nullable(),
});

// PATCH /api/products : Mettre à jour un produit (prix, stock, photo)
export async function PATCH(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    const parseResult = updateProductSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Données de modification de produit invalides", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { id, price, stockQuantity, image } = parseResult.data;

    const updateData: any = {};
    if (price !== undefined) {
      updateData.basePrice = Number(price);
      updateData.salePrice = Number(price);
    }
    if (stockQuantity !== undefined) {
      updateData.stockQuantity = Number(stockQuantity);
      updateData.status = Number(stockQuantity) > 0 ? "ACTIVE" : "OUT_OF_STOCK";
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    // Si une nouvelle photo est fournie, mettre à jour ou créer l'image principale
    if (image) {
      // Trouver l'image principale actuelle
      const primaryImage = await prisma.productImage.findFirst({
        where: { productId: id, isPrimary: true },
      });

      if (primaryImage) {
        await prisma.productImage.update({
          where: { id: primaryImage.id },
          data: { url: image },
        });
      } else {
        await prisma.productImage.create({
          data: {
            productId: id,
            url: image,
            isPrimary: true,
          },
        });
      }
    }

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error: any) {
    console.error("PATCH /api/products failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
