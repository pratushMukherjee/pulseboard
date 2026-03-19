import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const deviceId = searchParams.get("deviceId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const days = searchParams.get("days");

    const where: Record<string, unknown> = {};

    if (deviceId) {
      where.deviceId = deviceId;
    }

    if (startDate || endDate || days) {
      const timestampFilter: Record<string, Date> = {};
      if (startDate) {
        timestampFilter.gte = new Date(startDate);
      } else if (days) {
        timestampFilter.gte = new Date(
          Date.now() - parseInt(days) * 24 * 60 * 60 * 1000
        );
      }
      if (endDate) {
        timestampFilter.lte = new Date(endDate + "T23:59:59.999Z");
      }
      where.timestamp = timestampFilter;
    }

    const readings = await prisma.telemetryReading.findMany({
      where,
      orderBy: { timestamp: "asc" },
      take: 5000,
      include: {
        device: {
          select: { name: true, type: true },
        },
      },
    });

    // Aggregate energy by day for charting
    const energyByDay: Record<string, number[]> = {};
    for (const reading of readings) {
      const dateKey = new Date(reading.timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      if (!energyByDay[dateKey]) energyByDay[dateKey] = [];
      energyByDay[dateKey].push(reading.energyKwh);
    }

    const energyByDayArray = Object.entries(energyByDay).map(
      ([date, values]) => ({
        date,
        energy: parseFloat(
          (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2)
        ),
      })
    );

    // Get anomaly distribution
    const anomalies = await prisma.anomaly.findMany({
      where: where.timestamp
        ? {
            detectedAt: where.timestamp as Record<string, Date>,
            ...(deviceId ? { deviceId } : {}),
          }
        : deviceId
        ? { deviceId }
        : {},
    });

    const anomalyDist: Record<string, number> = {};
    for (const a of anomalies) {
      const label = a.type
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
      anomalyDist[label] = (anomalyDist[label] || 0) + 1;
    }

    const anomalyDistribution = Object.entries(anomalyDist).map(
      ([type, count]) => ({
        type,
        count,
      })
    );

    return NextResponse.json({
      readings,
      energyByDay: energyByDayArray,
      anomalyDistribution,
      total: readings.length,
    });
  } catch (error) {
    console.error("GET /api/telemetry error:", error);
    return NextResponse.json(
      { error: "Failed to fetch telemetry" },
      { status: 500 }
    );
  }
}
