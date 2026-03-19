import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import DashboardSummary from "@/components/DashboardSummary";
import type { DashboardStats } from "@/types";

const mockStats: DashboardStats = {
  totalDevices: 8,
  onlineDevices: 5,
  offlineDevices: 1,
  maintenanceDevices: 2,
  anomaliesToday: 3,
  avgEnergyKwh: 2.45,
  totalReadings: 4500,
  criticalAnomalies: 1,
};

describe("DashboardSummary", () => {
  it("should render all four summary cards", () => {
    render(<DashboardSummary stats={mockStats} />);

    expect(screen.getByText("Total Devices")).toBeInTheDocument();
    expect(screen.getByText("Online Devices")).toBeInTheDocument();
    expect(screen.getByText("Anomalies Today")).toBeInTheDocument();
    expect(screen.getByText("Avg Energy")).toBeInTheDocument();
  });

  it("should display correct values from stats", () => {
    render(<DashboardSummary stats={mockStats} />);

    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("2.45 kWh")).toBeInTheDocument();
  });

  it("should display subtitle details", () => {
    render(<DashboardSummary stats={mockStats} />);

    expect(screen.getByText("5 online")).toBeInTheDocument();
    expect(
      screen.getByText("1 offline, 2 maintenance")
    ).toBeInTheDocument();
    expect(screen.getByText("1 critical")).toBeInTheDocument();
    expect(screen.getByText("4,500 total readings")).toBeInTheDocument();
  });

  it("should handle zero anomalies correctly", () => {
    const zeroAnomalyStats: DashboardStats = {
      ...mockStats,
      anomaliesToday: 0,
      criticalAnomalies: 0,
    };
    render(<DashboardSummary stats={zeroAnomalyStats} />);

    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("0 critical")).toBeInTheDocument();
  });
});
