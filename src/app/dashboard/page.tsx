"use client";

import React, { useEffect, useState } from "react";
import DashboardSummary from "@/components/DashboardSummary";
import EnergyChart from "@/components/EnergyChart";
import AnomalyChart from "@/components/AnomalyChart";
import AnomalyList from "@/components/AnomalyList";
import type {
  DashboardStats,
  EnergyChartData,
  AnomalyChartData,
  Anomaly,
} from "@/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [energyData, setEnergyData] = useState<EnergyChartData[]>([]);
  const [anomalyChartData, setAnomalyChartData] = useState<AnomalyChartData[]>(
    []
  );
  const [recentAnomalies, setRecentAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [statsRes, telemetryRes, anomaliesRes] = await Promise.all([
          fetch("/api/stats"),
          fetch("/api/telemetry?days=7"),
          fetch("/api/anomalies?limit=10"),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (telemetryRes.ok) {
          const telemetryData = await telemetryRes.json();
          setEnergyData(telemetryData.energyByDay || []);
          setAnomalyChartData(telemetryData.anomalyDistribution || []);
        }

        if (anomaliesRes.ok) {
          const anomaliesData = await anomaliesRes.json();
          setRecentAnomalies(anomaliesData.anomalies || []);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg-gray-400 text-lg">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-lg-gray-900">Dashboard</h2>
        <p className="text-lg-gray-500 mt-1">
          Real-time overview of your LG smart appliance fleet
        </p>
      </div>

      {stats && <DashboardSummary stats={stats} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EnergyChart data={energyData} />
        <AnomalyChart data={anomalyChartData} />
      </div>

      <AnomalyList anomalies={recentAnomalies} />
    </div>
  );
}
