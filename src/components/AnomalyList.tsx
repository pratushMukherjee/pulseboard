"use client";

import React from "react";
import type { Anomaly } from "@/types";
import { getSeverityColor, getAnomalyTypeLabel, formatDate } from "@/lib/utils";

interface AnomalyListProps {
  anomalies: Anomaly[];
  title?: string;
  showDevice?: boolean;
}

export default function AnomalyList({
  anomalies,
  title = "Recent Anomalies",
  showDevice = true,
}: AnomalyListProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-lg-gray-200 p-6">
      <h3 className="text-lg font-semibold text-lg-gray-900 mb-4">{title}</h3>
      {anomalies.length === 0 ? (
        <p className="text-lg-gray-400 text-center py-8">
          No anomalies detected
        </p>
      ) : (
        <div className="space-y-3">
          {anomalies.map((anomaly) => (
            <div
              key={anomaly.id}
              className="flex items-start gap-4 p-4 rounded-lg bg-lg-gray-50 border border-lg-gray-100"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(
                      anomaly.severity
                    )}`}
                  >
                    {anomaly.severity}
                  </span>
                  <span className="text-xs text-lg-gray-500">
                    {getAnomalyTypeLabel(anomaly.type)}
                  </span>
                  {anomaly.resolved && (
                    <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium text-green-600 bg-green-100">
                      Resolved
                    </span>
                  )}
                </div>
                <p className="text-sm text-lg-gray-700">
                  {anomaly.description}
                </p>
                <div className="flex items-center gap-4 mt-2">
                  {showDevice && anomaly.device && (
                    <span className="text-xs text-lg-gray-500">
                      {anomaly.device.name}
                    </span>
                  )}
                  <span className="text-xs text-lg-gray-400">
                    {formatDate(anomaly.detectedAt)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
