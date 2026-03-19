import {
  detectEnergySpike,
  detectTemperatureAnomaly,
  detectVibrationExcess,
  analyzeReading,
} from "@/lib/anomaly-detection";

describe("Anomaly Detection", () => {
  describe("detectEnergySpike", () => {
    it("should detect energy spike when exceeding absolute threshold for WASHER", () => {
      const result = detectEnergySpike(5.0, [], "WASHER");
      expect(result).not.toBeNull();
      expect(result!.type).toBe("ENERGY_SPIKE");
      expect(result!.isAnomaly).toBe(true);
      expect(result!.description).toContain("5.00 kWh");
      expect(result!.description).toContain("WASHER");
    });

    it("should detect energy spike when exceeding 1.5x threshold as CRITICAL", () => {
      // WASHER energyMax is 3.5, so 1.5x = 5.25. 6.0 > 5.25 => CRITICAL
      const result = detectEnergySpike(6.0, [], "WASHER");
      expect(result).not.toBeNull();
      expect(result!.severity).toBe("CRITICAL");
    });

    it("should detect statistical energy spike (>2 std deviations)", () => {
      // Create historical readings with low mean and low std
      const historical = [1.0, 1.1, 0.9, 1.0, 1.05, 0.95, 1.0, 1.1, 0.9, 1.0];
      // Mean ~1.0, std ~0.065. 2 std = 0.13, upper = 1.13. So 1.5 is well above.
      const result = detectEnergySpike(1.5, historical, "WASHER");
      expect(result).not.toBeNull();
      expect(result!.type).toBe("ENERGY_SPIKE");
      expect(result!.description).toContain("standard deviations");
    });

    it("should return null for normal energy reading", () => {
      const result = detectEnergySpike(1.5, [1.0, 1.2, 1.5, 1.3, 1.4], "WASHER");
      expect(result).toBeNull();
    });

    it("should return null when energy is within absolute threshold and insufficient history", () => {
      const result = detectEnergySpike(2.0, [1.0, 2.0], "WASHER");
      expect(result).toBeNull();
    });
  });

  describe("detectTemperatureAnomaly", () => {
    it("should detect temperature below minimum for REFRIGERATOR", () => {
      // REFRIGERATOR tempMin is -5
      const result = detectTemperatureAnomaly(-10, "REFRIGERATOR");
      expect(result).not.toBeNull();
      expect(result!.type).toBe("TEMPERATURE_ANOMALY");
      expect(result!.isAnomaly).toBe(true);
      expect(result!.description).toContain("below minimum");
    });

    it("should detect temperature above maximum for REFRIGERATOR", () => {
      // REFRIGERATOR tempMax is 10
      const result = detectTemperatureAnomaly(20, "REFRIGERATOR");
      expect(result).not.toBeNull();
      expect(result!.type).toBe("TEMPERATURE_ANOMALY");
      expect(result!.description).toContain("exceeds maximum");
    });

    it("should set CRITICAL severity for large temperature deviation", () => {
      // WASHER tempMax is 75, so 90 is 15 above => CRITICAL (deviation > 10)
      const result = detectTemperatureAnomaly(90, "WASHER");
      expect(result).not.toBeNull();
      expect(result!.severity).toBe("CRITICAL");
    });

    it("should return null for temperature within range", () => {
      // WASHER range is 15-75
      const result = detectTemperatureAnomaly(40, "WASHER");
      expect(result).toBeNull();
    });
  });

  describe("detectVibrationExcess", () => {
    it("should detect vibration exceeding threshold for TV", () => {
      // TV vibrationMax is 0.05
      const result = detectVibrationExcess(0.1, "TV");
      expect(result).not.toBeNull();
      expect(result!.type).toBe("VIBRATION_EXCESS");
      expect(result!.isAnomaly).toBe(true);
    });

    it("should set CRITICAL severity when vibration is >2x threshold", () => {
      // TV vibrationMax is 0.05, so 0.15 is 3x => CRITICAL
      const result = detectVibrationExcess(0.15, "TV");
      expect(result).not.toBeNull();
      expect(result!.severity).toBe("CRITICAL");
    });

    it("should return null for vibration within threshold", () => {
      // WASHER vibrationMax is 1.2
      const result = detectVibrationExcess(0.5, "WASHER");
      expect(result).toBeNull();
    });
  });

  describe("analyzeReading", () => {
    it("should return empty array for normal reading", () => {
      const results = analyzeReading({
        energyKwh: 1.5,
        temperatureCelsius: 40,
        vibrationLevel: 0.5,
        cycleCount: 100,
        deviceType: "WASHER",
      });
      expect(results).toEqual([]);
    });

    it("should detect multiple anomalies in a single reading", () => {
      const results = analyzeReading({
        energyKwh: 5.0, // above WASHER max of 3.5
        temperatureCelsius: 90, // above WASHER max of 75
        vibrationLevel: 2.0, // above WASHER max of 1.2
        cycleCount: 100,
        deviceType: "WASHER",
      });
      expect(results.length).toBe(3);
      const types = results.map((r) => r.type);
      expect(types).toContain("ENERGY_SPIKE");
      expect(types).toContain("TEMPERATURE_ANOMALY");
      expect(types).toContain("VIBRATION_EXCESS");
    });

    it("should use device-type-specific thresholds", () => {
      // Energy of 0.4 is fine for WASHER (max 3.5) but bad for TV (max 0.5 but let's use 0.6)
      const washerResult = analyzeReading({
        energyKwh: 0.4,
        temperatureCelsius: 40,
        vibrationLevel: 0.3,
        cycleCount: 100,
        deviceType: "WASHER",
      });
      expect(washerResult).toEqual([]);

      // Same vibration of 0.3 is fine for WASHER (max 1.2) but excess for REFRIGERATOR (max 0.3)
      // Actually 0.3 === 0.3 so not exceeding. Use 0.35
      const fridgeResult = analyzeReading({
        energyKwh: 0.4,
        temperatureCelsius: 5,
        vibrationLevel: 0.35,
        cycleCount: 100,
        deviceType: "REFRIGERATOR",
      });
      expect(fridgeResult.length).toBeGreaterThan(0);
      expect(fridgeResult.some((r) => r.type === "VIBRATION_EXCESS")).toBe(true);
    });
  });
});
