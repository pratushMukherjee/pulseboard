import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomBetween(min, max + 1));
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

interface DeviceSeed {
  name: string;
  type: string;
  model: string;
  serialNumber: string;
  location: string;
  status: string;
  installDate: Date;
  energyRange: [number, number];
  tempRange: [number, number];
  vibrationRange: [number, number];
  cycleBase: number;
  humidityRange?: [number, number];
}

const devices: DeviceSeed[] = [
  {
    name: "Front Load Washer - Main Floor",
    type: "WASHER",
    model: "WM4000HBA",
    serialNumber: "LGW-2024-001-A7X9",
    location: "Building A - Floor 1 - Laundry Room",
    status: "ONLINE",
    installDate: new Date("2024-03-15"),
    energyRange: [0.8, 2.5],
    tempRange: [30, 60],
    vibrationRange: [0.1, 0.8],
    cycleBase: 1200,
    humidityRange: [60, 85],
  },
  {
    name: "Top Load Washer - Lab",
    type: "WASHER",
    model: "WT7400CV",
    serialNumber: "LGW-2024-002-B3K1",
    location: "Building B - Floor 2 - Testing Lab",
    status: "ONLINE",
    installDate: new Date("2024-05-20"),
    energyRange: [0.9, 2.8],
    tempRange: [28, 65],
    vibrationRange: [0.15, 0.9],
    cycleBase: 980,
    humidityRange: [55, 80],
  },
  {
    name: "Smart Refrigerator - Kitchen",
    type: "REFRIGERATOR",
    model: "LRMVS3006S",
    serialNumber: "LGR-2024-003-C5M2",
    location: "Building A - Floor 1 - Kitchen",
    status: "ONLINE",
    installDate: new Date("2024-01-10"),
    energyRange: [0.3, 0.8],
    tempRange: [2, 6],
    vibrationRange: [0.02, 0.15],
    cycleBase: 4500,
    humidityRange: [30, 45],
  },
  {
    name: "French Door Refrigerator - Break Room",
    type: "REFRIGERATOR",
    model: "LRFXS2503S",
    serialNumber: "LGR-2024-004-D8N4",
    location: "Building C - Floor 1 - Break Room",
    status: "MAINTENANCE",
    installDate: new Date("2023-11-05"),
    energyRange: [0.35, 0.9],
    tempRange: [1, 7],
    vibrationRange: [0.03, 0.18],
    cycleBase: 5200,
    humidityRange: [28, 42],
  },
  {
    name: "HVAC System - Main Office",
    type: "HVAC",
    model: "LMU540HV",
    serialNumber: "LGH-2024-005-E2P6",
    location: "Building A - Roof - HVAC Unit 1",
    status: "ONLINE",
    installDate: new Date("2024-02-28"),
    energyRange: [3.0, 8.5],
    tempRange: [20, 26],
    vibrationRange: [0.05, 0.4],
    cycleBase: 8800,
    humidityRange: [40, 60],
  },
  {
    name: "HVAC System - Server Room",
    type: "HVAC",
    model: "LMU360HV",
    serialNumber: "LGH-2024-006-F9Q8",
    location: "Building B - Basement - Server Room",
    status: "ONLINE",
    installDate: new Date("2024-04-12"),
    energyRange: [4.0, 10.0],
    tempRange: [18, 22],
    vibrationRange: [0.04, 0.35],
    cycleBase: 10200,
    humidityRange: [35, 50],
  },
  {
    name: "OLED TV - Conference Room",
    type: "TV",
    model: "OLED65C3PUA",
    serialNumber: "LGT-2024-007-G4R3",
    location: "Building A - Floor 3 - Conference Room A",
    status: "OFFLINE",
    installDate: new Date("2024-06-01"),
    energyRange: [0.1, 0.35],
    tempRange: [35, 55],
    vibrationRange: [0.0, 0.02],
    cycleBase: 320,
  },
  {
    name: "QuadWash Dishwasher - Cafeteria",
    type: "DISHWASHER",
    model: "LDTH7972S",
    serialNumber: "LGD-2024-008-H7S5",
    location: "Building A - Floor 1 - Cafeteria",
    status: "ONLINE",
    installDate: new Date("2024-07-15"),
    energyRange: [1.0, 2.2],
    tempRange: [45, 75],
    vibrationRange: [0.08, 0.6],
    cycleBase: 750,
    humidityRange: [70, 95],
  },
];

async function main() {
  console.log("Seeding PulseBoard database...");

  // Clear existing data
  await prisma.anomaly.deleteMany();
  await prisma.telemetryReading.deleteMany();
  await prisma.device.deleteMany();

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  for (const deviceSeed of devices) {
    console.log(`  Creating device: ${deviceSeed.name}`);

    const device = await prisma.device.create({
      data: {
        name: deviceSeed.name,
        type: deviceSeed.type,
        model: deviceSeed.model,
        serialNumber: deviceSeed.serialNumber,
        location: deviceSeed.location,
        status: deviceSeed.status,
        installDate: deviceSeed.installDate,
      },
    });

    // Generate 500+ telemetry readings over 30 days
    const readingsCount = randomInt(500, 600);
    const intervalMs = (30 * 24 * 60 * 60 * 1000) / readingsCount;

    const telemetryIds: string[] = [];

    for (let i = 0; i < readingsCount; i++) {
      const timestamp = new Date(thirtyDaysAgo.getTime() + i * intervalMs);

      // Add slight daily pattern variation
      const hourOfDay = timestamp.getHours();
      const dayMultiplier =
        hourOfDay >= 8 && hourOfDay <= 18 ? 1.2 : 0.8;

      const energyKwh = parseFloat(
        (
          randomBetween(deviceSeed.energyRange[0], deviceSeed.energyRange[1]) *
          dayMultiplier
        ).toFixed(3)
      );

      const temperatureCelsius = parseFloat(
        randomBetween(deviceSeed.tempRange[0], deviceSeed.tempRange[1]).toFixed(
          1
        )
      );

      const vibrationLevel = parseFloat(
        randomBetween(
          deviceSeed.vibrationRange[0],
          deviceSeed.vibrationRange[1]
        ).toFixed(3)
      );

      const cycleCount =
        deviceSeed.cycleBase + Math.floor(i * (randomBetween(0.5, 1.5)));

      const humidity = deviceSeed.humidityRange
        ? parseFloat(
            randomBetween(
              deviceSeed.humidityRange[0],
              deviceSeed.humidityRange[1]
            ).toFixed(1)
          )
        : null;

      const reading = await prisma.telemetryReading.create({
        data: {
          deviceId: device.id,
          timestamp,
          energyKwh,
          temperatureCelsius,
          vibrationLevel,
          cycleCount,
          humidity,
          metadata: JSON.stringify({
            firmwareVersion: "2.4.1",
            wifiSignalStrength: randomInt(-70, -30),
            reportingInterval: 3600,
          }),
        },
      });

      telemetryIds.push(reading.id);
    }

    console.log(`    Created ${readingsCount} telemetry readings`);
  }

  // Fetch all devices and their telemetry for anomaly generation
  const allDevices = await prisma.device.findMany({
    include: {
      telemetry: {
        orderBy: { timestamp: "desc" },
        take: 600,
      },
    },
  });

  console.log("  Creating anomalies...");

  const anomalyTypes = [
    "ENERGY_SPIKE",
    "TEMPERATURE_ANOMALY",
    "VIBRATION_EXCESS",
    "CYCLE_IRREGULAR",
  ];
  const severities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

  const anomalyDescriptions: Record<string, string[]> = {
    ENERGY_SPIKE: [
      "Energy consumption exceeded 2 standard deviations above the 7-day average",
      "Sudden surge in power draw detected during idle period",
      "Peak energy usage 3x normal operating levels",
    ],
    TEMPERATURE_ANOMALY: [
      "Internal temperature exceeded safe operating range by 15%",
      "Temperature sensor reported values outside calibration bounds",
      "Rapid temperature fluctuation detected within 5-minute window",
    ],
    VIBRATION_EXCESS: [
      "Vibration levels exceeded threshold indicating potential mechanical issue",
      "Abnormal oscillation pattern detected during spin cycle",
      "Persistent high-frequency vibration suggesting bearing wear",
    ],
    CYCLE_IRREGULAR: [
      "Cycle duration 40% longer than expected for selected program",
      "Incomplete cycle detected - device shut down prematurely",
      "Cycle count increment anomaly - possible sensor malfunction",
    ],
  };

  let anomalyCount = 0;

  for (const device of allDevices) {
    if (device.telemetry.length === 0) continue;

    // Generate 2-3 anomalies per device
    const numAnomalies = randomInt(2, 3);

    for (let i = 0; i < numAnomalies; i++) {
      const telemetryReading = randomChoice(device.telemetry);
      const anomalyType = randomChoice(anomalyTypes);
      const severity = randomChoice(severities);
      const description = randomChoice(anomalyDescriptions[anomalyType]);

      await prisma.anomaly.create({
        data: {
          deviceId: device.id,
          telemetryId: telemetryReading.id,
          type: anomalyType,
          severity,
          description,
          detectedAt: telemetryReading.timestamp,
          resolved: Math.random() > 0.6,
        },
      });

      anomalyCount++;
    }
  }

  console.log(`    Created ${anomalyCount} anomalies`);
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
