import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const projects = await prisma.project.findMany({
      where: {
        ...(status && status !== "全部" ? { status } : {}),
      },
      include: {
        quote: true,
        workLogs: true,
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(projects);
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return NextResponse.json({ error: "获取项目失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, quoteId, startDate, endDate } = body;

    if (!name) {
      return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        quoteId,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        companyId: "default",
      },
      include: {
        quote: true,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Failed to create project:", error);
    return NextResponse.json({ error: "创建项目失败" }, { status: 500 });
  }
}
