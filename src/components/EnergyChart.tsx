"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { EnergyChartData } from "@/types";

interface EnergyChartProps {
  data: EnergyChartData[];
  title?: string;
}

export default function EnergyChart({
  data,
  title = "Energy Consumption (Last 7 Days)",
}: EnergyChartProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-lg-gray-200 p-6">
      <h3 className="text-lg font-semibold text-lg-gray-900 mb-4">{title}</h3>
      {data.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-lg-gray-400">
          No energy data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: "#868E96" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#868E96" }}
              tickLine={false}
              axisLine={false}
              label={{
                value: "kWh",
                angle: -90,
                position: "insideLeft",
                style: { fontSize: 12, fill: "#868E96" },
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #DEE2E6",
                borderRadius: "8px",
              }}
              formatter={(value: number) => [`${value.toFixed(2)} kWh`, "Energy"]}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="energy"
              stroke="#A50034"
              strokeWidth={2}
              dot={{ fill: "#A50034", r: 3 }}
              activeDot={{ r: 5 }}
              name="Energy (kWh)"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
