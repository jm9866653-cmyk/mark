import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const payments = await prisma.payment.findMany({
      where: { projectId: id },
      orderBy: { dueDate: "asc" },
    });

    return NextResponse.json(payments);
  } catch (error) {
    console.error("Failed to fetch payments:", error);
    return NextResponse.json({ error: "获取回款记录失败" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { amount, dueDate, paidDate } = body;

    if (!amount || !dueDate) {
      return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
    }

    const payment = await prisma.payment.create({
      data: {
        amount: parseFloat(amount),
        dueDate: new Date(dueDate),
        paidDate: paidDate ? new Date(paidDate) : null,
        status: paidDate ? "paid" : "pending",
        projectId: id,
        companyId: "default",
      },
    });

    return NextResponse.json(payment, { status: 201 });
  } catch (error) {
    console.error("Failed to create payment:", error);
    return NextResponse.json({ error: "创建回款记录失败" }, { status: 500 });
  }
}
