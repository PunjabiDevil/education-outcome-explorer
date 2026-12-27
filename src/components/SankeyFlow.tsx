"use client";
import React from "react";
import ReactECharts from "echarts-for-react";
import { OutcomeRecord } from "@/types/outcomes";

interface SankeyTooltipParams {
  dataType?: string;
  name?: string;
  data?: {
    source?: string;
    target?: string;
    value?: number;
  };
}

export default function SankeyFlow({ data }: { data: OutcomeRecord[] }) {
  const nodeNames = Array.from(
    new Set(data.flatMap((d) => [d.field, d.sector]))
  );

  const option = {
    tooltip: {
      trigger: "item",
      formatter: (params: SankeyTooltipParams) => {
        if (params.dataType === "edge" && params.data) {
          return `${params.data.source} → ${params.data.target}<br/><b>${Number(
            params.data.value ?? 0
          ).toLocaleString()} graduates</b>`;
        }
        return `<b>${params.name ?? ""}</b>`;
      },
    },
    series: [
      {
        type: "sankey",
        layout: "none",
        emphasis: { focus: "adjacency" },
        nodeAlign: "justify",
        lineStyle: { color: "gradient", curveness: 0.5, opacity: 0.45 },
        label: { color: "#1e293b", fontSize: 12, fontWeight: 500 },
        data: nodeNames.map((name) => ({ name })),
        links: data.map((d) => ({
          source: d.field,
          target: d.sector,
          value: d.graduates,
        })),
      },
    ],
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">
        Education to Industry Employment Flow
      </h2>
      <p className="text-sm text-slate-500 mb-4">
        Mapping graduates from degree disciplines to destination sectors
      </p>
      <ReactECharts option={option} style={{ height: 340 }} />
    </div>
  );
}