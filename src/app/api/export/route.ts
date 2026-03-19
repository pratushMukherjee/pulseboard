import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { stringify } from "csv-stringify/sync";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const deviceId = searchParams.get("deviceId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: Record<string, unknown> = {};

    if (deviceId) {
      where.deviceId = deviceId;
    }

    if (startDate || endDate) {
      const timestampFilter: Record<string, Date> = {};
      if (startDate) {
        timestampFilter.gte = new Date(startDate);
      }
      if (endDate) {
        timestampFilter.lte = new Date(endDate + "T23:59:59.999Z");
      }
      where.timestamp = timestampFilter;
    }

    const readings = await prisma.telemetryReading.findMany({
      where,
      orderBy: { timestamp: "asc" },
      include: {
        device: {
          select: {
            name: true,
            type: true,
            model: true,
            serialNumber: true,
            location: true,
          },
        },
      },
    });

    const rows = readings.map((r) => ({
      "Device Name": r.device.name,
      "Device Type": r.device.type,
      Model: r.device.model,
      "Serial Number": r.device.serialNumber,
      Location: r.device.location,
      Timestamp: new Date(r.timestamp).toISOString(),
      "Energy (kWh)": r.energyKwh.toFixed(3),
      "Temperature (C)": r.temperatureCelsius.toFixed(1),
      "Vibration Level": r.vibrationLevel.toFixed(3),
      "Cycle Count": r.cycleCount,
      "Humidity (%)": r.humidity !== null ? r.humidity.toFixed(1) : "",
    }));

    const csv = stringify(rows, {
      header: true,
      columns: [
        "Device Name",
        "Device Type",
        "Model",
        "Serial Number",
        "Location",
        "Timestamp",
        "Energy (kWh)",
        "Temperature (C)",
        "Vibration Level",
        "Cycle Count",
        "Humidity (%)",
      ],
    });

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="pulseboard-export.csv"`,
      },
    });
  } catch (error) {
    console.error("GET /api/export error:", error);
    return NextResponse.json(
      { error: "Failed to generate export" },
      { status: 500 }
    );
  }
}
