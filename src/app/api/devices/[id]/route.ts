import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const device = await prisma.device.findUnique({
      where: { id: params.id },
      include: {
        telemetry: {
          orderBy: { timestamp: "desc" },
          take: 500,
        },
        anomalies: {
          orderBy: { detectedAt: "desc" },
          take: 50,
        },
      },
    });

    if (!device) {
      return NextResponse.json(
        { error: "Device not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ device });
  } catch (error) {
    console.error("GET /api/devices/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch device" },
      { status: 500 }
    );
  }
}
