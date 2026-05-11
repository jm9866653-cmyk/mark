import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function generateQuoteNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `QT${year}${month}${day}${random}`;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const quotes = await prisma.quote.findMany({
      where: {
        ...(status && status !== "全部" ? { status } : {}),
      },
      include: {
        items: {
          include: {
            material: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(quotes);
  } catch (error) {
    console.error("Failed to fetch quotes:", error);
    return NextResponse.json({ error: "获取报价单失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientName, projectName, items, marginRate } = body;

    if (!clientName || !projectName || !items?.length) {
      return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
    }

    const subtotal = items.reduce(
      (sum: number, item: { quantity: number; unitPrice: number; discount: number }) =>
        sum + item.quantity * item.unitPrice * (1 - item.discount / 100),
      0
    );

    const margin = subtotal * marginRate;
    const total = subtotal + margin;

    const quote = await prisma.quote.create({
      data: {
        quoteNumber: generateQuoteNumber(),
        clientName,
        projectName,
        subtotal,
        marginRate: marginRate || 0.15,
        margin,
        total,
        items: {
          create: items.map(
            (item: { materialId: string; quantity: number; unitPrice: number; discount: number }) => ({
              materialId: item.materialId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              discount: item.discount || 0,
              lineTotal: item.quantity * item.unitPrice * (1 - (item.discount || 0) / 100),
            })
          ),
        },
        companyId: "default",
      },
      include: {
        items: {
          include: {
            material: true,
          },
        },
      },
    });

    return NextResponse.json(quote, { status: 201 });
  } catch (error) {
    console.error("Failed to create quote:", error);
    return NextResponse.json({ error: "创建报价单失败" }, { status: 500 });
  }
}
