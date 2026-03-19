import type {
  TelemetryInput,
  AnomalyDetectionResult,
  DeviceType,
  DeviceThresholds,
  StatisticsResult,
} from "@/types";
import { calculateStatistics } from "./utils";

/**
 * Device-type-specific thresholds for anomaly detection.
 */
const DEVICE_THRESHOLDS: Record<DeviceType, DeviceThresholds> = {
  WASHER: {
    energyMax: 3.5,
    tempMin: 15,
    tempMax: 75,
    vibrationMax: 1.2,
  },
  REFRIGERATOR: {
    energyMax: 1.2,
    tempMin: -5,
    tempMax: 10,
    vibrationMax: 0.3,
  },
  HVAC: {
    energyMax: 12.0,
    tempMin: 14,
    tempMax: 32,
    vibrationMax: 0.6,
  },
  TV: {
    energyMax: 0.5,
    tempMin: 20,
    tempMax: 70,
    vibrationMax: 0.05,
  },
  DISHWASHER: {
    energyMax: 3.0,
    tempMin: 30,
    tempMax: 85,
    vibrationMax: 0.9,
  },
};

/**
 * Detect energy spike anomalies.
 * Returns an anomaly if the reading exceeds 2 standard deviations from the mean,
 * or exceeds the absolute threshold for the device type.
 */
export function detectEnergySpike(
  currentEnergy: number,
  historicalReadings: number[],
  deviceType: DeviceType
): AnomalyDetectionResult | null {
  const threshold = DEVICE_THRESHOLDS[deviceType];

  // Check absolute threshold
  if (currentEnergy > threshold.energyMax) {
    return {
      isAnomaly: true,
      type: "ENERGY_SPIKE",
      severity: currentEnergy > threshold.energyMax * 1.5 ? "CRITICAL" : "HIGH",
      description: `Energy consumption of ${currentEnergy.toFixed(
        2
      )} kWh exceeds maximum threshold of ${threshold.energyMax} kWh for ${deviceType} devices`,
    };
  }

  // Check statistical anomaly
  if (historicalReadings.length >= 5) {
    const stats: StatisticsResult = calculateStatistics(historicalReadings);
    const upperBound = stats.mean + 2 * stats.standardDeviation;

    if (currentEnergy > upperBound && stats.standardDeviation > 0) {
      const deviationsAbove =
        (currentEnergy - stats.mean) / stats.standardDeviation;
      const severity =
        deviationsAbove > 3 ? "HIGH" : deviationsAbove > 2 ? "MEDIUM" : "LOW";

      return {
        isAnomaly: true,
        type: "ENERGY_SPIKE",
        severity,
        description: `Energy consumption of ${currentEnergy.toFixed(
          2
        )} kWh is ${deviationsAbove.toFixed(
          1
        )} standard deviations above the mean of ${stats.mean.toFixed(2)} kWh`,
      };
    }
  }

  return null;
}

/**
 * Detect temperature anomalies.
 * Returns an anomaly if the temperature is outside the expected range for the device type.
 */
export function detectTemperatureAnomaly(
  temperature: number,
  deviceType: DeviceType
): AnomalyDetectionResult | null {
  const threshold = DEVICE_THRESHOLDS[deviceType];

  if (temperature < threshold.tempMin) {
    const deviation = threshold.tempMin - temperature;
    const severity =
      deviation > 10 ? "CRITICAL" : deviation > 5 ? "HIGH" : "MEDIUM";

    return {
      isAnomaly: true,
      type: "TEMPERATURE_ANOMALY",
      severity,
      description: `Temperature of ${temperature.toFixed(
        1
      )}\u00B0C is below minimum threshold of ${threshold.tempMin}\u00B0C for ${deviceType} devices`,
    };
  }

  if (temperature > threshold.tempMax) {
    const deviation = temperature - threshold.tempMax;
    const severity =
      deviation > 10 ? "CRITICAL" : deviation > 5 ? "HIGH" : "MEDIUM";

    return {
      isAnomaly: true,
      type: "TEMPERATURE_ANOMALY",
      severity,
      description: `Temperature of ${temperature.toFixed(
        1
      )}\u00B0C exceeds maximum threshold of ${threshold.tempMax}\u00B0C for ${deviceType} devices`,
    };
  }

  return null;
}

/**
 * Detect vibration excess anomalies.
 * Returns an anomaly if vibration exceeds the device-type threshold.
 */
export function detectVibrationExcess(
  vibrationLevel: number,
  deviceType: DeviceType
): AnomalyDetectionResult | null {
  const threshold = DEVICE_THRESHOLDS[deviceType];

  if (vibrationLevel > threshold.vibrationMax) {
    const ratio = vibrationLevel / threshold.vibrationMax;
    const severity =
      ratio > 2.0 ? "CRITICAL" : ratio > 1.5 ? "HIGH" : "MEDIUM";

    return {
      isAnomaly: true,
      type: "VIBRATION_EXCESS",
      severity,
      description: `Vibration level of ${vibrationLevel.toFixed(
        3
      )} exceeds threshold of ${
        threshold.vibrationMax
      } for ${deviceType} devices (${ratio.toFixed(1)}x threshold)`,
    };
  }

  return null;
}

/**
 * Run all anomaly detectors on a single telemetry reading.
 * Returns an array of all detected anomalies (may be empty).
 */
export function analyzeReading(
  reading: TelemetryInput,
  historicalEnergyReadings: number[] = []
): AnomalyDetectionResult[] {
  const anomalies: AnomalyDetectionResult[] = [];

  const energyResult = detectEnergySpike(
    reading.energyKwh,
    historicalEnergyReadings,
    reading.deviceType
  );
  if (energyResult) {
    anomalies.push(energyResult);
  }

  const tempResult = detectTemperatureAnomaly(
    reading.temperatureCelsius,
    reading.deviceType
  );
  if (tempResult) {
    anomalies.push(tempResult);
  }

  const vibrationResult = detectVibrationExcess(
    reading.vibrationLevel,
    reading.deviceType
  );
  if (vibrationResult) {
    anomalies.push(vibrationResult);
  }

  return anomalies;
}

/**
 * Get the thresholds for a specific device type.
 */
export function getDeviceThresholds(deviceType: DeviceType): DeviceThresholds {
  return DEVICE_THRESHOLDS[deviceType];
}
