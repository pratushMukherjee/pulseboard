"use client";

import React from "react";

export default function Header() {
  return (
    <header className="bg-white border-b border-lg-gray-200 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-lg-red rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-lg">LG</span>
        </div>
        <div>
          <h1 className="text-xl font-bold text-lg-gray-900">PulseBoard</h1>
          <p className="text-xs text-lg-gray-500">
            Smart Appliance Analytics
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-lg-gray-600">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>
        <div className="w-8 h-8 bg-lg-gray-200 rounded-full flex items-center justify-center">
          <span className="text-sm font-medium text-lg-gray-600">A</span>
        </div>
      </div>
    </header>
  );
}
