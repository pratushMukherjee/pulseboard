import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get("type");
    const status = searchParams.get("status");

    const where: Record<string, string> = {};
    if (type) where.type = type;
    if (status) where.status = status;

    const devices = await prisma.device.findMany({
      where,
      orderBy: { name: "asc" },
      include: {
        telemetry: {
          orderBy: { timestamp: "desc" },
          take: 1,
        },
      },
    });

    const devicesWithLatest = devices.map((device) => ({
      ...device,
      latestTelemetry: device.telemetry[0] || null,
      telemetry: undefined,
    }));

    return NextResponse.json({ devices: devicesWithLatest });
  } catch (error) {
    console.error("GET /api/devices error:", error);
    return NextResponse.json(
      { error: "Failed to fetch devices" },
      { status: 500 }
    );
  }
}
