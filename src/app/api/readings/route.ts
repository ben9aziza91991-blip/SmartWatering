import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 200;

export async function GET(request: NextRequest) {
  try {
    const rawLimit = request.nextUrl.searchParams.get("limit");
    const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : DEFAULT_LIMIT;
    const take =
      Number.isFinite(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, MAX_LIMIT)
        : DEFAULT_LIMIT;

    const rows = await prisma.sensorData.findMany({
      orderBy: { id: "desc" },
      take,
    });

    // Reverse so the chart reads oldest -> newest left to right
    const readings = rows.reverse().map((row) => ({
      id: row.id,
      soil: Number(row.soilMoisture),
      temperature: Number(row.temperature),
      humidity: Number(row.humidity),
      timestamp: row.timestamp,
    }));

    return NextResponse.json({ readings, limit: take });
  } catch (error) {
    console.error("Failed to fetch sensor_data:", error);
    return NextResponse.json({ error: "Database query failed" }, { status: 500 });
  }
}