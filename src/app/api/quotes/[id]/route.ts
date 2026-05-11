import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import puppeteer from "puppeteer";
import { generateQuoteHTML } from "@/lib/pdf/quote-template";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const quote = await prisma.quote.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            material: true,
          },
        },
        company: true,
      },
    });

    if (!quote) {
      return NextResponse.json({ error: "报价单不存在" }, { status: 404 });
    }

    const html = generateQuoteHTML({
      quoteNumber: quote.quoteNumber,
      clientName: quote.clientName,
      projectName: quote.projectName,
      items: quote.items.map((item) => ({
        material: {
          name: item.material.name,
          brand: item.material.brand,
          model: item.material.model,
          unit: item.material.unit,
        },
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discount: item.discount,
        lineTotal: item.lineTotal,
      })),
      subtotal: quote.subtotal,
      marginRate: quote.marginRate,
      margin: quote.margin,
      total: quote.total,
      createdAt: quote.createdAt.toISOString(),
      validUntil: quote.validUntil?.toISOString(),
      companyName: quote.company?.name || undefined,
      companyAddress: quote.company?.address || undefined,
      companyPhone: quote.company?.phone || undefined,
    });

    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" },
    });

    await browser.close();

    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="报价单_${quote.quoteNumber}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Failed to generate PDF:", error);
    return NextResponse.json({ error: "生成PDF失败" }, { status: 500 });
  }
}
