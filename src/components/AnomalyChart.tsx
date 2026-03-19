"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { AnomalyChartData } from "@/types";

interface AnomalyChartProps {
  data: AnomalyChartData[];
  title?: string;
}

const COLORS = ["#A50034", "#E74C3C", "#F39C12", "#3498DB"];

export default function AnomalyChart({
  data,
  title = "Anomaly Distribution by Type",
}: AnomalyChartProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-lg-gray-200 p-6">
      <h3 className="text-lg font-semibold text-lg-gray-900 mb-4">{title}</h3>
      {data.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-lg-gray-400">
          No anomaly data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E9ECEF" />
            <XAxis
              dataKey="type"
              tick={{ fontSize: 11, fill: "#868E96" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#868E96" }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #DEE2E6",
                borderRadius: "8px",
              }}
              formatter={(value: number) => [value, "Count"]}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
