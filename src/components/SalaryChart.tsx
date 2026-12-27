"use client";
import React from "react";
import ReactECharts from "echarts-for-react";
import { OutcomeRecord } from "@/types/outcomes";

export default function SalaryChart({ data }: { data: OutcomeRecord[] }) {
  const bySector = new Map<
    string,
    { s1: number[]; s5: number[]; s10: number[] }
  >();

  for (const row of data) {
    const current = bySector.get(row.sector) ?? { s1: [], s5: [], s10: [] };
    current.s1.push(row.salary_1y);
    current.s5.push(row.salary_5y);
    current.s10.push(row.salary_10y);
    bySector.set(row.sector, current);
  }

  const sectors = Array.from(bySector.keys());
  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
    },
    legend: {
      data: ["1-Year", "5-Year", "10-Year"],
      right: 10,
      top: 0,
    },
    grid: { left: 60, right: 20, top: 40, bottom: 40 },
    xAxis: {
      type: "category",
      data: sectors,
      axisLabel: { color: "#475569", fontSize: 12 },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        color: "#475569",
        formatter: (val: number) => `€${Math.round(val / 1000)}k`,
      },
    },
    series: [
      {
        name: "1-Year",
        type: "bar",
        itemStyle: { color: "#5eead4", borderRadius: [4, 4, 0, 0] },
        data: sectors.map((s) => avg(bySector.get(s)!.s1)),
      },
      {
        name: "5-Year",
        type: "bar",
        itemStyle: { color: "#6366f1", borderRadius: [4, 4, 0, 0] },
        data: sectors.map((s) => avg(bySector.get(s)!.s5)),
      },
      {
        name: "10-Year",
        type: "bar",
        itemStyle: { color: "#334155", borderRadius: [4, 4, 0, 0] },
        data: sectors.map((s) => avg(bySector.get(s)!.s10)),
      },
    ],
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">
        Median Salary Growth by Sector
      </h2>
      <p className="text-sm text-slate-500 mb-4">
        1-year, 5-year, and 10-year progression for the filtered cohort
      </p>
      <ReactECharts option={option} style={{ height: 300 }} />
    </div>
  );
}