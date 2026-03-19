import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const deviceId = searchParams.get("deviceId");
    const severity = searchParams.get("severity");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: Record<string, string> = {};
    if (deviceId) where.deviceId = deviceId;
    if (severity) where.severity = severity;

    const anomalies = await prisma.anomaly.findMany({
      where,
      orderBy: { detectedAt: "desc" },
      take: limit,
      include: {
        device: {
          select: {
            id: true,
            name: true,
            type: true,
            model: true,
          },
        },
      },
    });

    return NextResponse.json({ anomalies, total: anomalies.length });
  } catch (error) {
    console.error("GET /api/anomalies error:", error);
    return NextResponse.json(
      { error: "Failed to fetch anomalies" },
      { status: 500 }
    );
  }
}
