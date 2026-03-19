export type DeviceType =
  | "WASHER"
  | "REFRIGERATOR"
  | "HVAC"
  | "TV"
  | "DISHWASHER";

export type DeviceStatus = "ONLINE" | "OFFLINE" | "MAINTENANCE";

export type AnomalyType =
  | "ENERGY_SPIKE"
  | "TEMPERATURE_ANOMALY"
  | "VIBRATION_EXCESS"
  | "CYCLE_IRREGULAR";

export type AnomalySeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  model: string;
  serialNumber: string;
  location: string;
  status: DeviceStatus;
  installDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceWithTelemetry extends Device {
  telemetry: TelemetryReading[];
  anomalies: Anomaly[];
}

export interface TelemetryReading {
  id: string;
  deviceId: string;
  timestamp: string;
  energyKwh: number;
  temperatureCelsius: number;
  vibrationLevel: number;
  cycleCount: number;
  humidity: number | null;
  metadata: string | null;
}

export interface Anomaly {
  id: string;
  deviceId: string;
  telemetryId: string;
  type: AnomalyType;
  severity: AnomalySeverity;
  description: string;
  detectedAt: string;
  resolved: boolean;
  device?: Device;
  telemetry?: TelemetryReading;
}

export interface DashboardStats {
  totalDevices: number;
  onlineDevices: number;
  offlineDevices: number;
  maintenanceDevices: number;
  anomaliesToday: number;
  avgEnergyKwh: number;
  totalReadings: number;
  criticalAnomalies: number;
}

export interface EnergyChartData {
  date: string;
  energy: number;
}

export interface AnomalyChartData {
  type: string;
  count: number;
}

export interface ExportParams {
  deviceId?: string;
  startDate: string;
  endDate: string;
}

export interface StatisticsResult {
  mean: number;
  standardDeviation: number;
  min: number;
  max: number;
  count: number;
}

export interface AnomalyDetectionResult {
  isAnomaly: boolean;
  type: AnomalyType;
  severity: AnomalySeverity;
  description: string;
}

export interface TelemetryInput {
  energyKwh: number;
  temperatureCelsius: number;
  vibrationLevel: number;
  cycleCount: number;
  deviceType: DeviceType;
}

export interface DeviceThresholds {
  energyMax: number;
  tempMin: number;
  tempMax: number;
  vibrationMax: number;
}
