import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const [
      totalDevices,
      onlineDevices,
      offlineDevices,
      maintenanceDevices,
      totalReadings,
      avgEnergyResult,
      anomaliesToday,
      criticalAnomalies,
    ] = await Promise.all([
      prisma.device.count(),
      prisma.device.count({ where: { status: "ONLINE" } }),
      prisma.device.count({ where: { status: "OFFLINE" } }),
      prisma.device.count({ where: { status: "MAINTENANCE" } }),
      prisma.telemetryReading.count(),
      prisma.telemetryReading.aggregate({
        _avg: { energyKwh: true },
      }),
      prisma.anomaly.count({
        where: {
          detectedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.anomaly.count({
        where: {
          severity: "CRITICAL",
          resolved: false,
        },
      }),
    ]);

    const stats = {
      totalDevices,
      onlineDevices,
      offlineDevices,
      maintenanceDevices,
      totalReadings,
      avgEnergyKwh: avgEnergyResult._avg.energyKwh || 0,
      anomaliesToday,
      criticalAnomalies,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
