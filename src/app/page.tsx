"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, RotateCcw } from "lucide-react";
import { OutcomeRecord } from "@/types/outcomes";
import SankeyFlow from "@/components/SankeyFlow";
import SalaryChart from "@/components/SalaryChart";

export default function Home() {
  const [data, setData] = useState<OutcomeRecord[]>([]);
  const [selectedField, setSelectedField] = useState("All");
  const [selectedSector, setSelectedSector] = useState("All");
  const [exporting, setExporting] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/data/outcomes.json")
      .then((res) => res.json())
      .then(setData);
  }, []);

  const fields = useMemo(
    () => ["All", ...Array.from(new Set(data.map((d) => d.field))).sort()],
    [data]
  );

  const sectors = useMemo(
    () => ["All", ...Array.from(new Set(data.map((d) => d.sector))).sort()],
    [data]
  );

  const filtered = useMemo(() => {
    return data.filter((d) => {
      const matchField = selectedField === "All" || d.field === selectedField;
      const matchSector =
        selectedSector === "All" || d.sector === selectedSector;
      return matchField && matchSector;
    });
  }, [data, selectedField, selectedSector]);

  const totalGraduates = filtered.reduce((acc, cur) => acc + cur.graduates, 0);

  const weightedAvg = (key: keyof OutcomeRecord) => {
    if (!totalGraduates) return 0;
    const sum = filtered.reduce(
      (acc, cur) => acc + Number(cur[key]) * cur.graduates,
      0
    );
    return sum / totalGraduates;
  };

  const handleReset = () => {
    setSelectedField("All");
    setSelectedSector("All");
  };

  const handleExportPng = async () => {
    if (!dashboardRef.current) return;
    try {
      setExporting(true);
      const dataUrl = await toPng(dashboardRef.current, {
        cacheBust: true,
        backgroundColor: "#f8fafc",
      });
      const link = document.createElement("a");
      link.download = `outcomepath-${selectedField.toLowerCase().replace(/\s+/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  const empRate = weightedAvg("employment_rate");
  const startSalary = Math.round(weightedAvg("salary_1y"));
  const furtherStudy = weightedAvg("further_study_rate");
  const relevance = weightedAvg("course_relevance");

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-6 shrink-0 flex flex-col justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            OutcomePath
          </h1>
          <p className="text-xs text-slate-500 mb-6">
            Education-to-Employment Explorer
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">
                Degree Field
              </label>
              <select
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {fields.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">
                Destination Sector
              </label>
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {sectors.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg py-2 text-sm font-medium transition"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Filters
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 mt-8">
          Sample cohort data · Ready for HEA / CSO CSV import
        </p>
      </aside>

      {/* Main Dashboard */}
      <main className="flex-1 p-6 md:p-8 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Graduate Outcomes Overview
            </h2>
            <p className="text-sm text-slate-500">
              Showing {totalGraduates.toLocaleString()} graduates across{" "}
              {filtered.length} cohort path{filtered.length === 1 ? "" : "s"}
            </p>
          </div>

          <button
            onClick={handleExportPng}
            disabled={exporting || filtered.length === 0}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Download className="w-4 h-4" />
            {exporting ? "Exporting..." : "Export PNG"}
          </button>
        </div>

        {/* Exportable Area */}
        <div ref={dashboardRef} className="space-y-6">
          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Employment Rate
              </p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {empRate.toFixed(1)}%
              </p>
              <span className="inline-block mt-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                Cohort avg
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Median Starting Salary
              </p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                €{startSalary.toLocaleString()}
              </p>
              <span className="inline-block mt-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                Year 1 annualized
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Further Study
              </p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {furtherStudy.toFixed(1)}%
              </p>
              <span className="inline-block mt-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                Continuing education
              </span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Course Relevance
              </p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {relevance.toFixed(1)}%
              </p>
              <span className="inline-block mt-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-teal-50 text-teal-700">
                Relevant to role
              </span>
            </div>
          </div>

          {/* Plain-English Insight Banner */}
          {filtered.length > 0 && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-3.5 text-sm text-indigo-950">
              <strong>Counsellor Summary:</strong> In the current selection (
              {selectedField === "All" ? "All degree fields" : selectedField} →{" "}
              {selectedSector === "All" ? "All sectors" : selectedSector}),{" "}
              <strong>{empRate.toFixed(1)}%</strong> of graduates entered
              employment with a weighted median starting salary of{" "}
              <strong>€{startSalary.toLocaleString()}</strong>. About{" "}
              <strong>{relevance.toFixed(1)}%</strong> report their role is
              closely aligned with their degree.
            </div>
          )}

          {/* Charts */}
          {filtered.length > 0 ? (
            <>
              <SankeyFlow data={filtered} />
              <SalaryChart data={filtered} />
            </>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
              No graduate pathways match that exact field + sector combination.
              Try resetting your filters.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}