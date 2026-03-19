import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import DeviceTable from "@/components/DeviceTable";
import type { Device } from "@/types";

// Mock next/link to render a plain anchor
jest.mock("next/link", () => {
  return function MockLink({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) {
    return <a href={href}>{children}</a>;
  };
});

const mockDevices: Device[] = [
  {
    id: "dev-1",
    name: "Front Load Washer",
    type: "WASHER",
    model: "WM4000HBA",
    serialNumber: "LGW-2024-001",
    location: "Building A - Floor 1",
    status: "ONLINE",
    installDate: "2024-03-15T00:00:00Z",
    createdAt: "2024-03-15T00:00:00Z",
    updatedAt: "2024-03-15T00:00:00Z",
  },
  {
    id: "dev-2",
    name: "Smart Refrigerator",
    type: "REFRIGERATOR",
    model: "LRMVS3006S",
    serialNumber: "LGR-2024-003",
    location: "Building A - Kitchen",
    status: "OFFLINE",
    installDate: "2024-01-10T00:00:00Z",
    createdAt: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z",
  },
  {
    id: "dev-3",
    name: "HVAC Unit",
    type: "HVAC",
    model: "LMU540HV",
    serialNumber: "LGH-2024-005",
    location: "Building A - Roof",
    status: "MAINTENANCE",
    installDate: "2024-02-28T00:00:00Z",
    createdAt: "2024-02-28T00:00:00Z",
    updatedAt: "2024-02-28T00:00:00Z",
  },
];

describe("DeviceTable", () => {
  it("should render all device rows", () => {
    render(<DeviceTable devices={mockDevices} />);

    expect(screen.getByText("Front Load Washer")).toBeInTheDocument();
    expect(screen.getByText("Smart Refrigerator")).toBeInTheDocument();
    expect(screen.getByText("HVAC Unit")).toBeInTheDocument();
  });

  it("should display status indicators for each device", () => {
    render(<DeviceTable devices={mockDevices} />);

    expect(screen.getByText("ONLINE")).toBeInTheDocument();
    expect(screen.getByText("OFFLINE")).toBeInTheDocument();
    expect(screen.getByText("MAINTENANCE")).toBeInTheDocument();
  });

  it("should display device model numbers", () => {
    render(<DeviceTable devices={mockDevices} />);

    expect(screen.getByText("WM4000HBA")).toBeInTheDocument();
    expect(screen.getByText("LRMVS3006S")).toBeInTheDocument();
    expect(screen.getByText("LMU540HV")).toBeInTheDocument();
  });

  it("should display device type labels", () => {
    render(<DeviceTable devices={mockDevices} />);

    expect(screen.getByText("Washer")).toBeInTheDocument();
    expect(screen.getByText("Refrigerator")).toBeInTheDocument();
    expect(screen.getByText("HVAC")).toBeInTheDocument();
  });

  it("should render View Details links for each device", () => {
    render(<DeviceTable devices={mockDevices} />);

    const links = screen.getAllByText("View Details");
    expect(links).toHaveLength(3);
    expect(links[0].closest("a")).toHaveAttribute("href", "/devices/dev-1");
    expect(links[1].closest("a")).toHaveAttribute("href", "/devices/dev-2");
  });

  it("should show empty state when no devices", () => {
    render(<DeviceTable devices={[]} />);

    expect(screen.getByText("No devices found")).toBeInTheDocument();
  });

  it("should display serial numbers", () => {
    render(<DeviceTable devices={mockDevices} />);

    expect(screen.getByText("LGW-2024-001")).toBeInTheDocument();
    expect(screen.getByText("LGR-2024-003")).toBeInTheDocument();
  });
});
