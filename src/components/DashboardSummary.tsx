"use client";

import React from "react";
import type { DashboardStats } from "@/types";

interface DashboardSummaryProps {
  stats: DashboardStats;
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  color: string;
}

function StatCard({ title, value, subtitle, color }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-lg-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-lg-gray-500">{title}</p>
          <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
          <p className="text-sm text-lg-gray-400 mt-1">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

export default function DashboardSummary({ stats }: DashboardSummaryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        title="Total Devices"
        value={stats.totalDevices}
        subtitle={`${stats.onlineDevices} online`}
        color="text-lg-gray-900"
      />
      <StatCard
        title="Online Devices"
        value={stats.onlineDevices}
        subtitle={`${stats.offlineDevices} offline, ${stats.maintenanceDevices} maintenance`}
        color="text-green-600"
      />
      <StatCard
        title="Anomalies Today"
        value={stats.anomaliesToday}
        subtitle={`${stats.criticalAnomalies} critical`}
        color={stats.anomaliesToday > 0 ? "text-orange-600" : "text-green-600"}
      />
      <StatCard
        title="Avg Energy"
        value={`${stats.avgEnergyKwh.toFixed(2)} kWh`}
        subtitle={`${stats.totalReadings.toLocaleString()} total readings`}
        color="text-blue-600"
      />
    </div>
  );
}
