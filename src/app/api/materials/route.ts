import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const materials = await prisma.material.findMany({
      where: {
        isActive: true,
        ...(category && category !== "全部" ? { category } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { brand: { contains: search } },
                { model: { contains: search } },
              ],
            }
          : {}),
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });

    return NextResponse.json(materials);
  } catch (error) {
    console.error("Failed to fetch materials:", error);
    return NextResponse.json({ error: "获取素材失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, category, brand, model, unit, price, specs, imageUrl } = body;

    if (!name || !category || price === undefined) {
      return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
    }

    const material = await prisma.material.create({
      data: {
        name,
        category,
        brand,
        model,
        unit: unit || "个",
        price: parseFloat(price),
        specs,
        imageUrl,
        companyId: "default",
      },
    });

    return NextResponse.json(material, { status: 201 });
  } catch (error) {
    console.error("Failed to create material:", error);
    return NextResponse.json({ error: "创建素材失败" }, { status: 500 });
  }
}
