import {
  formatDate,
  formatEnergy,
  formatTemperature,
  getStatusColor,
  getSeverityColor,
  calculateStatistics,
  getDeviceTypeLabel,
  getAnomalyTypeLabel,
  toDateInputValue,
} from "@/lib/utils";

describe("Utility Functions", () => {
  describe("formatDate", () => {
    it("should format a date string to human-readable format", () => {
      const result = formatDate("2024-06-15T10:30:00Z", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      expect(result).toContain("Jun");
      expect(result).toContain("15");
      expect(result).toContain("2024");
    });

    it("should format a Date object", () => {
      const date = new Date("2024-06-15T12:00:00Z");
      const result = formatDate(date, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      expect(result).toContain("2024");
    });

    it("should use default format options when none provided", () => {
      const result = formatDate("2024-06-15T10:30:00Z");
      expect(typeof result).toBe("string");
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe("formatEnergy", () => {
    it("should format energy in kWh for values >= 1", () => {
      expect(formatEnergy(2.5)).toBe("2.50 kWh");
    });

    it("should format energy in Wh for values < 1", () => {
      expect(formatEnergy(0.5)).toBe("500 Wh");
    });

    it("should format zero correctly", () => {
      expect(formatEnergy(0)).toBe("0 Wh");
    });

    it("should handle small decimal values", () => {
      expect(formatEnergy(0.123)).toBe("123 Wh");
    });
  });

  describe("formatTemperature", () => {
    it("should format temperature with degree symbol and C", () => {
      const result = formatTemperature(23.5);
      expect(result).toBe("23.5\u00B0C");
    });

    it("should format negative temperatures", () => {
      const result = formatTemperature(-5.2);
      expect(result).toBe("-5.2\u00B0C");
    });
  });

  describe("getStatusColor", () => {
    it("should return green classes for ONLINE", () => {
      const result = getStatusColor("ONLINE");
      expect(result).toContain("green");
    });

    it("should return red classes for OFFLINE", () => {
      const result = getStatusColor("OFFLINE");
      expect(result).toContain("red");
    });

    it("should return yellow classes for MAINTENANCE", () => {
      const result = getStatusColor("MAINTENANCE");
      expect(result).toContain("yellow");
    });

    it("should return gray classes for unknown status", () => {
      const result = getStatusColor("UNKNOWN" as "ONLINE");
      expect(result).toContain("gray");
    });
  });

  describe("getSeverityColor", () => {
    it("should return blue classes for LOW", () => {
      expect(getSeverityColor("LOW")).toContain("blue");
    });

    it("should return yellow classes for MEDIUM", () => {
      expect(getSeverityColor("MEDIUM")).toContain("yellow");
    });

    it("should return orange classes for HIGH", () => {
      expect(getSeverityColor("HIGH")).toContain("orange");
    });

    it("should return red classes for CRITICAL", () => {
      expect(getSeverityColor("CRITICAL")).toContain("red");
    });
  });

  describe("calculateStatistics", () => {
    it("should calculate correct statistics for a dataset", () => {
      const values = [2, 4, 4, 4, 5, 5, 7, 9];
      const result = calculateStatistics(values);
      expect(result.mean).toBe(5);
      expect(result.min).toBe(2);
      expect(result.max).toBe(9);
      expect(result.count).toBe(8);
      expect(result.standardDeviation).toBeGreaterThan(0);
    });

    it("should return zeros for empty array", () => {
      const result = calculateStatistics([]);
      expect(result.mean).toBe(0);
      expect(result.standardDeviation).toBe(0);
      expect(result.min).toBe(0);
      expect(result.max).toBe(0);
      expect(result.count).toBe(0);
    });

    it("should handle single value", () => {
      const result = calculateStatistics([5]);
      expect(result.mean).toBe(5);
      expect(result.standardDeviation).toBe(0);
      expect(result.min).toBe(5);
      expect(result.max).toBe(5);
      expect(result.count).toBe(1);
    });

    it("should handle identical values", () => {
      const result = calculateStatistics([3, 3, 3, 3]);
      expect(result.mean).toBe(3);
      expect(result.standardDeviation).toBe(0);
      expect(result.min).toBe(3);
      expect(result.max).toBe(3);
    });

    it("should calculate standard deviation correctly", () => {
      // Known dataset: [2, 4, 4, 4, 5, 5, 7, 9]
      // Mean = 5, Variance = 4, StdDev = 2
      const result = calculateStatistics([2, 4, 4, 4, 5, 5, 7, 9]);
      expect(result.standardDeviation).toBe(2);
    });
  });

  describe("getDeviceTypeLabel", () => {
    it("should return human-readable label for device types", () => {
      expect(getDeviceTypeLabel("WASHER")).toBe("Washer");
      expect(getDeviceTypeLabel("REFRIGERATOR")).toBe("Refrigerator");
      expect(getDeviceTypeLabel("HVAC")).toBe("HVAC");
      expect(getDeviceTypeLabel("TV")).toBe("TV");
      expect(getDeviceTypeLabel("DISHWASHER")).toBe("Dishwasher");
    });

    it("should return the original string for unknown types", () => {
      expect(getDeviceTypeLabel("UNKNOWN")).toBe("UNKNOWN");
    });
  });

  describe("getAnomalyTypeLabel", () => {
    it("should return human-readable labels for anomaly types", () => {
      expect(getAnomalyTypeLabel("ENERGY_SPIKE")).toBe("Energy Spike");
      expect(getAnomalyTypeLabel("TEMPERATURE_ANOMALY")).toBe(
        "Temperature Anomaly"
      );
      expect(getAnomalyTypeLabel("VIBRATION_EXCESS")).toBe("Vibration Excess");
      expect(getAnomalyTypeLabel("CYCLE_IRREGULAR")).toBe("Cycle Irregular");
    });
  });

  describe("toDateInputValue", () => {
    it("should format date as YYYY-MM-DD", () => {
      const date = new Date(2024, 5, 15); // June 15, 2024
      expect(toDateInputValue(date)).toBe("2024-06-15");
    });

    it("should pad single digit months and days", () => {
      const date = new Date(2024, 0, 5); // January 5, 2024
      expect(toDateInputValue(date)).toBe("2024-01-05");
    });
  });
});
