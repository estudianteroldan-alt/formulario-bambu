import { NextResponse } from "next/server";
import { connection } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

function formatBambooCode(num: number): string {
  return `BAMBÚ-${String(num).padStart(3, "0")}`;
}

export async function GET() {
  await connection();
  if (!isDatabaseConfigured) {
    return NextResponse.json({
      nextCode: formatBambooCode(1),
      source: "fallback",
    });
  }

  try {
    const latest = await prisma.bambooRecord.findFirst({
      orderBy: { id: "desc" },
      select: { id: true, codigoFicha: true },
    });

    if (!latest) {
      return NextResponse.json({
        nextCode: formatBambooCode(1),
        source: "database",
      });
    }

    const match = latest.codigoFicha.match(/(\d+)$/);
    const nextNumber = match ? Number(match[1]) + 1 : latest.id + 1;

    return NextResponse.json({
      nextCode: formatBambooCode(nextNumber),
      source: "database",
    });
  } catch {
    return NextResponse.json({
      nextCode: formatBambooCode(1),
      source: "fallback",
    });
  }
}
