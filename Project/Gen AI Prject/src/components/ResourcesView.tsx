import { useMemo, useState } from "react";
import { CAMPUS_RESOURCES } from "../data/campusKnowledge";
import type { CampusResource, RegulationScope } from "../types";

interface ResourcesViewProps {
  onAskAboutResource: (prompt: string, scope: RegulationScope) => void;
}

const CATEGORIES: Array<"All" | CampusResource["category"]> = [
  "All",
  "Academic",
  "Examinations",
  "Hostel & Transport",
  "Library & Research",
  "Placements",
];

function mapCategoryToScope(
  category: CampusResource["category"]
): RegulationScope {
  switch (category) {
    case "Examinations":
      return "Exams & Hall Tickets";
    case "Hostel & Transport":
    case "Library & Research":
      return "Hostel & Campus Life";
    case "Placements":
      return "Placement & Career Cell";
    default:
      return "Academic Regulations 2024-25";
  }
}

export function ResourcesView({ onAskAboutResource }: ResourcesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | CampusResource["category"]
  >("All");
  const [query, setQuery] = useState("");

  const filteredResources = useMemo(() => {
    return CAMPUS_RESOURCES.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.officeOrPortal.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, query]);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-display text-[26px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] tracking-tight">
          KLH University Campus Resources
        </h1>
        <p className="text-[14px] text-[#45464d] dark:text-[#94a3b8] mt-1">
          Browse verified handbooks, examination portals, hostel rules, and
          launch a contextual KLH AI query directly.
        </p>
      </div>

      {/* Search + Category Filter Tabs */}
      <div className="flex flex-col gap-3 mb-6">
        <div className="relative">
          <span className="material-symbols-outlined text-[18px] text-[#76777d] dark:text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2">
            search
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter handbooks, portals, or campus offices..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#161b26] border border-[#e3e2e4] dark:border-[#283142] text-[14px] text-[#1b1c1e] dark:text-[#f0f6fc] placeholder:text-[#76777d] focus:outline-none focus:border-[#0051d5] dark:focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-[#1b1c1e] dark:bg-blue-600 text-white"
                    : "bg-[#f4f3f5] dark:bg-[#161b26] text-[#45464d] dark:text-[#94a3b8] hover:bg-[#efedf0] dark:hover:bg-[#1c2230] border border-transparent dark:border-[#283142]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resource List */}
      {filteredResources.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#161b26] border border-[#e3e2e4] dark:border-[#283142] p-8 text-center">
          <p className="text-[14px] text-[#45464d] dark:text-[#94a3b8]">
            No campus resources matched &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            className="mt-3 px-4 py-2 rounded-lg bg-[#1b1c1e] dark:bg-blue-600 text-white text-[13px] font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResources.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl bg-white dark:bg-[#161b26] border border-[#e3e2e4] dark:border-[#283142] p-5 flex flex-col justify-between gap-4 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
            >
              <div>
                <div className="text-[12px] text-[#45464d] dark:text-[#94a3b8] mb-1.5">
                  <span>{res.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{res.updated}</span>
                </div>
                <h2 className="font-display text-[16px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] mb-2">
                  {res.title}
                </h2>
                <p className="text-[13.5px] leading-relaxed text-[#45464d] dark:text-[#94a3b8]">
                  {res.summary}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#e3e2e4] dark:border-[#222a38] gap-3">
                <span className="text-[12px] text-[#76777d] dark:text-[#64748b] truncate">
                  {res.officeOrPortal}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onAskAboutResource(
                      res.suggestedPrompt,
                      mapCategoryToScope(res.category)
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f4f3f5] dark:bg-[#1c2230] hover:bg-[#0051d5] dark:hover:bg-blue-600 text-[#1b1c1e] dark:text-[#f0f6fc] hover:text-white text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Ask KLH AI</span>
                  <span className="material-symbols-outlined text-[15px]">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
