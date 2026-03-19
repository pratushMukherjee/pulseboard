"use client";

import React, { useEffect, useState } from "react";
import type { Device, TelemetryReading } from "@/types";
import { toDateInputValue, formatDate } from "@/lib/utils";

export default function ExportPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [startDate, setStartDate] = useState<string>(
    toDateInputValue(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
  );
  const [endDate, setEndDate] = useState<string>(
    toDateInputValue(new Date())
  );
  const [preview, setPreview] = useState<TelemetryReading[]>([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    async function fetchDevices() {
      try {
        const res = await fetch("/api/devices");
        if (res.ok) {
          const data = await res.json();
          setDevices(data.devices || []);
        }
      } catch (error) {
        console.error("Failed to fetch devices:", error);
      }
    }
    fetchDevices();
  }, []);

  async function handlePreview() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate,
        endDate,
      });
      if (selectedDeviceId) params.set("deviceId", selectedDeviceId);

      const res = await fetch(`/api/telemetry?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPreview((data.readings || []).slice(0, 20));
      }
    } catch (error) {
      console.error("Failed to fetch preview:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const params = new URLSearchParams({
        startDate,
        endDate,
      });
      if (selectedDeviceId) params.set("deviceId", selectedDeviceId);

      const res = await fetch(`/api/export?${params.toString()}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `pulseboard-export-${startDate}-to-${endDate}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Failed to export:", error);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-lg-gray-900">Export Data</h2>
        <p className="text-lg-gray-500 mt-1">
          Export telemetry data as CSV for analysis
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-lg-gray-200 p-6">
        <h3 className="text-lg font-semibold text-lg-gray-900 mb-4">
          Export Settings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="device-select"
              className="block text-sm font-medium text-lg-gray-700 mb-1"
            >
              Device
            </label>
            <select
              id="device-select"
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="w-full input-field"
            >
              <option value="">All Devices</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.model})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="start-date"
              className="block text-sm font-medium text-lg-gray-700 mb-1"
            >
              Start Date
            </label>
            <input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full input-field"
            />
          </div>
          <div>
            <label
              htmlFor="end-date"
              className="block text-sm font-medium text-lg-gray-700 mb-1"
            >
              End Date
            </label>
            <input
              id="end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full input-field"
            />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={handlePreview}
            disabled={loading}
            className="btn-secondary"
          >
            {loading ? "Loading..." : "Preview Data"}
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn-primary"
          >
            {exporting ? "Exporting..." : "Export to CSV"}
          </button>
        </div>
      </div>

      {preview.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-lg-gray-200">
          <div className="p-4 border-b border-lg-gray-200">
            <h3 className="text-lg font-semibold text-lg-gray-900">
              Preview (first 20 rows)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-lg-gray-200">
                  <th className="text-left px-4 py-2 text-xs font-semibold text-lg-gray-500">
                    Timestamp
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-lg-gray-500">
                    Energy (kWh)
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-lg-gray-500">
                    Temperature
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-lg-gray-500">
                    Vibration
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-lg-gray-500">
                    Cycles
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-lg-gray-500">
                    Humidity
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lg-gray-100">
                {preview.map((reading) => (
                  <tr key={reading.id} className="hover:bg-lg-gray-50">
                    <td className="px-4 py-2 text-sm text-lg-gray-600">
                      {formatDate(reading.timestamp)}
                    </td>
                    <td className="px-4 py-2 text-sm text-lg-gray-600">
                      {reading.energyKwh.toFixed(3)}
                    </td>
                    <td className="px-4 py-2 text-sm text-lg-gray-600">
                      {reading.temperatureCelsius.toFixed(1)}°C
                    </td>
                    <td className="px-4 py-2 text-sm text-lg-gray-600">
                      {reading.vibrationLevel.toFixed(3)}
                    </td>
                    <td className="px-4 py-2 text-sm text-lg-gray-600">
                      {reading.cycleCount}
                    </td>
                    <td className="px-4 py-2 text-sm text-lg-gray-600">
                      {reading.humidity !== null
                        ? `${reading.humidity.toFixed(1)}%`
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
