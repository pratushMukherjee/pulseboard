"use client";

import React, { useEffect, useState } from "react";
import DeviceTable from "@/components/DeviceTable";
import type { Device, DeviceType, DeviceStatus } from "@/types";

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<DeviceType | "">("");
  const [statusFilter, setStatusFilter] = useState<DeviceStatus | "">("");

  useEffect(() => {
    async function fetchDevices() {
      try {
        const params = new URLSearchParams();
        if (typeFilter) params.set("type", typeFilter);
        if (statusFilter) params.set("status", statusFilter);

        const res = await fetch(`/api/devices?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setDevices(data.devices || []);
        }
      } catch (error) {
        console.error("Failed to fetch devices:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDevices();
  }, [typeFilter, statusFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg-gray-400 text-lg">Loading devices...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-lg-gray-900">Devices</h2>
        <p className="text-lg-gray-500 mt-1">
          Manage and monitor your LG smart appliance fleet
        </p>
      </div>

      <DeviceTable
        devices={devices}
        showFilters={true}
        onFilterType={setTypeFilter}
        onFilterStatus={setStatusFilter}
        activeTypeFilter={typeFilter}
        activeStatusFilter={statusFilter}
      />
    </div>
  );
}
