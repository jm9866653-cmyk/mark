import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const workLogs = await prisma.workLog.findMany({
      where: { projectId: id },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(workLogs);
  } catch (error) {
    console.error("Failed to fetch work logs:", error);
    return NextResponse.json({ error: "获取工时记录失败" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { workerName, hours, date, description } = body;

    if (!workerName || !hours || !date) {
      return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
    }

    const workLog = await prisma.workLog.create({
      data: {
        workerName,
        hours: parseFloat(hours),
        date: new Date(date),
        description,
        projectId: id,
        companyId: "default",
      },
    });

    return NextResponse.json(workLog, { status: 201 });
  } catch (error) {
    console.error("Failed to create work log:", error);
    return NextResponse.json({ error: "创建工时记录失败" }, { status: 500 });
  }
}
