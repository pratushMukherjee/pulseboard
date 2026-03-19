"use client";

import React from "react";
import Link from "next/link";
import type { Device, DeviceType, DeviceStatus } from "@/types";
import { getStatusColor, getDeviceTypeLabel } from "@/lib/utils";

interface DeviceTableProps {
  devices: Device[];
  showFilters?: boolean;
  onFilterType?: (type: DeviceType | "") => void;
  onFilterStatus?: (status: DeviceStatus | "") => void;
  activeTypeFilter?: DeviceType | "";
  activeStatusFilter?: DeviceStatus | "";
}

export default function DeviceTable({
  devices,
  showFilters = false,
  onFilterType,
  onFilterStatus,
  activeTypeFilter = "",
  activeStatusFilter = "",
}: DeviceTableProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-lg-gray-200">
      {showFilters && (
        <div className="p-4 border-b border-lg-gray-200 flex gap-4">
          <select
            value={activeTypeFilter}
            onChange={(e) => onFilterType?.(e.target.value as DeviceType | "")}
            className="px-3 py-2 border border-lg-gray-300 rounded-lg text-sm text-lg-gray-700 focus:outline-none focus:ring-2 focus:ring-lg-red"
            aria-label="Filter by type"
          >
            <option value="">All Types</option>
            <option value="WASHER">Washer</option>
            <option value="REFRIGERATOR">Refrigerator</option>
            <option value="HVAC">HVAC</option>
            <option value="TV">TV</option>
            <option value="DISHWASHER">Dishwasher</option>
          </select>
          <select
            value={activeStatusFilter}
            onChange={(e) =>
              onFilterStatus?.(e.target.value as DeviceStatus | "")
            }
            className="px-3 py-2 border border-lg-gray-300 rounded-lg text-sm text-lg-gray-700 focus:outline-none focus:ring-2 focus:ring-lg-red"
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Offline</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-lg-gray-200">
              <th className="text-left px-6 py-3 text-xs font-semibold text-lg-gray-500 uppercase tracking-wider">
                Device
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-lg-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-lg-gray-500 uppercase tracking-wider">
                Model
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-lg-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-lg-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-lg-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lg-gray-100">
            {devices.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center text-lg-gray-400"
                >
                  No devices found
                </td>
              </tr>
            ) : (
              devices.map((device) => (
                <tr
                  key={device.id}
                  className="hover:bg-lg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-lg-gray-900">
                        {device.name}
                      </p>
                      <p className="text-xs text-lg-gray-500">
                        {device.serialNumber}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-lg-gray-600">
                    {getDeviceTypeLabel(device.type)}
                  </td>
                  <td className="px-6 py-4 text-sm text-lg-gray-600">
                    {device.model}
                  </td>
                  <td className="px-6 py-4 text-sm text-lg-gray-600">
                    {device.location}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        device.status
                      )}`}
                      data-testid={`status-${device.id}`}
                    >
                      {device.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/devices/${device.id}`}
                      className="text-lg-red hover:text-lg-red-dark text-sm font-medium"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
