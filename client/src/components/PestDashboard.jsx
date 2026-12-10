import React, { useState } from "react";
import { useMyStore } from "../store/store";

// Mock data matching your exact structured JSON schema so you can preview the UI immediately
const MOCK_REPORT = {
  area: "Rawalpada, Dahisar East",
  month: "December",
  summary:
    "Cooler winter temperatures in Dahisar East reduce mosquito breeding outdoors, but indoor rodent and cockroach activity spikes as pests seek warmth and food in residential buildings near Sanjay Gandhi National Park.",
  pests: [
    {
      name: "Rodent",
      score: 75,
      riskLevel: "High",
      reason:
        "Proximity to SGNP greenery and storm drains drives rats into ground-floor kitchens and society parking areas for warmth.",
      tip: "Seal gaps under main doors with metal sweep strips and keep society garbage bins tightly covered overnight.",
    },
    {
      name: "Cockroach",
      score: 65,
      riskLevel: "Moderate",
      reason:
        "High indoor kitchen humidity and shared apartment plumbing shafts provide ideal shelter during cooler nights.",
      tip: "Apply gel bait near sink drains and behind refrigerators; avoid leaving damp dishcloths overnight.",
    },
    {
      name: "Mosquito",
      score: 50,
      riskLevel: "Moderate",
      reason:
        "Post-monsoon stagnation in nearby nallahs and potted balcony plants sustains moderate evening Aedes/Culex activity.",
      tip: "Empty balcony plant trays every 3 days and install fine mesh screens on bathroom exhaust vents.",
    },
    {
      name: "Termite",
      score: 30,
      riskLevel: "Low",
      reason:
        "Dry December air slows surface swarming, though moisture-prone walls facing greenery remain susceptible.",
      tip: "Keep wooden wardrobes slightly away from damp exterior walls and check door frames for mud tubes.",
    },
  ],
};

const QUICK_AREAS = [
  "Rawalpada, Dahisar East",
  "Borivali West",
  "Kandivali East",
  "Andheri West",
  "Bandra East",
];

const getRiskTheme = (riskLevel) => {
  switch (riskLevel?.toLowerCase()) {
    case "high":
      return {
        bar: "bg-rose-500",
        track: "bg-rose-100",
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-500",
      };
    case "moderate":
      return {
        bar: "bg-amber-500",
        track: "bg-amber-100",
        badge: "bg-amber-50 text-amber-800 border-amber-200",
        dot: "bg-amber-500",
      };
    default:
      return {
        bar: "bg-emerald-500",
        track: "bg-emerald-100",
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
      };
  }
};

export default function PestDashboard() {
  const [query, setQuery] = useState("Rawalpada, Dahisar East");
  const { prompt: report, generatePromp, prompting, promptErr } = useMyStore();
  // const [report, setReport] = useState(MOCK_REPORT);
  const [isLoading, setIsLoading] = useState(false);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    await generatePromp({ prompt: query });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top App Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              Mumbai Hyperlocal Monitor
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Pest Activity Index
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Seasonal risk & prevention insights
          </p>
        </header>

        {/* Search & Quick-Select Card */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
          <form
            onSubmit={handleFormSubmit}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              name="prompt"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Mumbai locality (e.g., Rawalpada, Dahisar East)..."
              disabled={isLoading}
              className="flex-1 bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900 transition"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="bg-slate-900 text-white text-sm font-semibold px-6 py-3 rounded-xl hover:bg-slate-800 active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
            >
              {prompting ? "Analyzing..." : "Check Index"}
            </button>
          </form>

          {/* Quick-Select Suburb Chips */}
          {/* <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Popular:</span>
            {QUICK_AREAS?.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => {
                  setQuery(area);
                  setReport((prev) => ({ ...prev, area }));
                }}
                className={`text-xs px-3 py-1.5 rounded-full border transition cursor-pointer ${
                  query === area
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                }`}
              >
                {area}
              </button>
            ))}
          </div> */}
        </section>

        {/* Results Dashboard */}
        {prompting
          ? <div className="w-10 h-10 border-4 border-b-transparent rounded-full animate-spin mx-auto mt-20"></div>
          : report && (
              <main className="space-y-6">
                {/* Locality Overview Banner */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                        Selected Locality
                      </p>
                      <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                        {report.area}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">
                        {report.month} Baseline
                      </span>
                    </div>
                  </div>

                  <p className="mt-3.5 text-sm text-slate-600 leading-relaxed">
                    {report.summary}
                  </p>

                  {/* Risk Legend */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      Risk Scale:
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      0–39 Low
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      40–69 Moderate
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      70–100 High
                    </span>
                  </div>
                </div>

                {/* 2-Column Pest Progress Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report?.pests?.length &&
                    report?.pests.map((pest) => {
                      const theme = getRiskTheme(pest.riskLevel);
                      const score = Math.min(100, Math.max(0, pest.score));

                      return (
                        <article
                          key={pest.name}
                          className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col justify-between hover:border-slate-300 transition"
                        >
                          <div>
                            {/* Card Header: Pest Name + Risk Pill */}
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-base font-bold text-slate-900">
                                {pest.name}
                              </h3>
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${theme.badge}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${theme.dot}`}
                                />
                                {pest.riskLevel}
                              </span>
                            </div>

                            {/* Score + Animated Progress Bar */}
                            <div className="mt-4">
                              <div className="flex items-baseline justify-between mb-1.5">
                                <span className="text-xs font-medium text-slate-500">
                                  Activity Index
                                </span>
                                <span className="text-sm font-bold text-slate-900">
                                  {score}
                                  <span className="text-xs font-normal text-slate-400">
                                    /100
                                  </span>
                                </span>
                              </div>

                              <div
                                className={`w-full h-2.5 rounded-full overflow-hidden ${theme.track}`}
                                role="progressbar"
                                aria-valuenow={score}
                                aria-valuemin={0}
                                aria-valuemax={100}
                              >
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ease-out ${theme.bar}`}
                                  style={{ width: `${score}%` }}
                                />
                              </div>
                            </div>

                            {/* Micro-Environment Reason */}
                            <p className="mt-4 text-xs text-slate-600 leading-relaxed">
                              {pest.reason}
                            </p>
                          </div>

                          {/* Prevention Callout Box */}
                          <div className="mt-4 pt-3 border-t border-slate-100">
                            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                                Recommended Action
                              </p>
                              <p className="text-xs text-slate-700 leading-relaxed">
                                {pest.tip}
                              </p>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                </div>
              </main>
            )}
      </div>
    </div>
  );
}
