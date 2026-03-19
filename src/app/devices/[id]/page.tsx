"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import EnergyChart from "@/components/EnergyChart";
import AnomalyList from "@/components/AnomalyList";
import type {
  DeviceWithTelemetry,
  EnergyChartData,
} from "@/types";
import {
  getStatusColor,
  getDeviceTypeLabel,
  formatDate,
} from "@/lib/utils";

export default function DeviceDetailPage() {
  const params = useParams();
  const deviceId = params?.id as string;
  const [device, setDevice] = useState<DeviceWithTelemetry | null>(null);
  const [energyData, setEnergyData] = useState<EnergyChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!deviceId) return;

    async function fetchDevice() {
      try {
        const res = await fetch(`/api/devices/${deviceId}`);
        if (res.ok) {
          const data = await res.json();
          setDevice(data.device);

          if (data.device?.telemetry) {
            const grouped: Record<string, number[]> = {};
            for (const reading of data.device.telemetry) {
              const date = new Date(reading.timestamp).toLocaleDateString(
                "en-US",
                { month: "short", day: "numeric" }
              );
              if (!grouped[date]) grouped[date] = [];
              grouped[date].push(reading.energyKwh);
            }

            const chartData: EnergyChartData[] = Object.entries(grouped).map(
              ([date, values]) => ({
                date,
                energy: parseFloat(
                  (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2)
                ),
              })
            );

            setEnergyData(chartData.slice(-30));
          }
        }
      } catch (error) {
        console.error("Failed to fetch device:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDevice();
  }, [deviceId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg-gray-400 text-lg">Loading device...</div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg-gray-400 text-lg">Device not found</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-lg-gray-900">{device.name}</h2>
        <p className="text-lg-gray-500 mt-1">Device Details and Telemetry</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-lg-gray-200 p-6">
        <h3 className="text-lg font-semibold text-lg-gray-900 mb-4">
          Device Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-lg-gray-500">Type</p>
            <p className="font-medium text-lg-gray-900">
              {getDeviceTypeLabel(device.type)}
            </p>
          </div>
          <div>
            <p className="text-sm text-lg-gray-500">Model</p>
            <p className="font-medium text-lg-gray-900">{device.model}</p>
          </div>
          <div>
            <p className="text-sm text-lg-gray-500">Serial Number</p>
            <p className="font-medium text-lg-gray-900">
              {device.serialNumber}
            </p>
          </div>
          <div>
            <p className="text-sm text-lg-gray-500">Location</p>
            <p className="font-medium text-lg-gray-900">{device.location}</p>
          </div>
          <div>
            <p className="text-sm text-lg-gray-500">Status</p>
            <span
              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                device.status
              )}`}
            >
              {device.status}
            </span>
          </div>
          <div>
            <p className="text-sm text-lg-gray-500">Install Date</p>
            <p className="font-medium text-lg-gray-900">
              {formatDate(device.installDate, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      <EnergyChart data={energyData} title="Energy Consumption (Last 30 Days)" />

      <AnomalyList
        anomalies={device.anomalies || []}
        title="Anomaly History"
        showDevice={false}
      />
    </div>
  );
}
