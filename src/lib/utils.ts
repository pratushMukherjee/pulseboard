import type {
  DeviceStatus,
  AnomalySeverity,
  StatisticsResult,
} from "@/types";

/**
 * Format a date string or Date object into a human-readable format.
 */
export function formatDate(
  date: string | Date,
  options?: Intl.DateTimeFormatOptions
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return d.toLocaleDateString("en-US", options || defaultOptions);
}

/**
 * Format energy value in kWh with appropriate precision.
 */
export function formatEnergy(kwh: number): string {
  if (kwh < 1) {
    return `${(kwh * 1000).toFixed(0)} Wh`;
  }
  return `${kwh.toFixed(2)} kWh`;
}

/**
 * Format temperature with unit.
 */
export function formatTemperature(celsius: number): string {
  return `${celsius.toFixed(1)}\u00B0C`;
}

/**
 * Get the CSS color class for a device status.
 */
export function getStatusColor(status: DeviceStatus): string {
  switch (status) {
    case "ONLINE":
      return "text-green-600 bg-green-100";
    case "OFFLINE":
      return "text-red-600 bg-red-100";
    case "MAINTENANCE":
      return "text-yellow-600 bg-yellow-100";
    default:
      return "text-gray-600 bg-gray-100";
  }
}

/**
 * Get the CSS color class for an anomaly severity.
 */
export function getSeverityColor(severity: AnomalySeverity): string {
  switch (severity) {
    case "LOW":
      return "text-blue-600 bg-blue-100";
    case "MEDIUM":
      return "text-yellow-600 bg-yellow-100";
    case "HIGH":
      return "text-orange-600 bg-orange-100";
    case "CRITICAL":
      return "text-red-600 bg-red-100";
    default:
      return "text-gray-600 bg-gray-100";
  }
}

/**
 * Calculate statistical measures for a dataset.
 */
export function calculateStatistics(values: number[]): StatisticsResult {
  if (values.length === 0) {
    return { mean: 0, standardDeviation: 0, min: 0, max: 0, count: 0 };
  }

  const count = values.length;
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / count;

  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
  const avgSquaredDiff =
    squaredDiffs.reduce((a, b) => a + b, 0) / count;
  const standardDeviation = Math.sqrt(avgSquaredDiff);

  const min = Math.min(...values);
  const max = Math.max(...values);

  return {
    mean: parseFloat(mean.toFixed(4)),
    standardDeviation: parseFloat(standardDeviation.toFixed(4)),
    min: parseFloat(min.toFixed(4)),
    max: parseFloat(max.toFixed(4)),
    count,
  };
}

/**
 * Get a human-readable label for a device type.
 */
export function getDeviceTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    WASHER: "Washer",
    REFRIGERATOR: "Refrigerator",
    HVAC: "HVAC",
    TV: "TV",
    DISHWASHER: "Dishwasher",
  };
  return labels[type] || type;
}

/**
 * Get a human-readable label for an anomaly type.
 */
export function getAnomalyTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    ENERGY_SPIKE: "Energy Spike",
    TEMPERATURE_ANOMALY: "Temperature Anomaly",
    VIBRATION_EXCESS: "Vibration Excess",
    CYCLE_IRREGULAR: "Cycle Irregular",
  };
  return labels[type] || type;
}

/**
 * Format a date as YYYY-MM-DD for input fields.
 */
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
