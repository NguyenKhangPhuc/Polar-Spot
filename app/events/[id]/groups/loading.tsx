import React from "react";

export default function EventGroupsLoading() {
  return (
    <div className="w-full min-h-screen bg-polar-page text-polar-ink font-montserrat overflow-x-hidden py-24 px-6 md:px-16 select-none animate-pulse">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        {/* 1. Header Skeleton */}
        <div className="space-y-4 border-b border-polar-ink/25 pb-6 w-full">
          <div className="w-48 h-8 rounded-sm bg-polar-surface border border-polar-ink/20" />
          <div className="space-y-2 pt-1">
            <div className="w-72 sm:w-96 h-9 rounded-sm bg-polar-surface border border-polar-ink/20" />
            <div className="w-48 sm:w-64 h-4 rounded-sm bg-polar-surface/60 border border-polar-ink/20" />
          </div>
        </div>

        {/* 2. Main 2-Column Responsive Body Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
          {/* Left Column: Filter Sidebar Skeleton */}
          <div className="w-full lg:col-span-4 xl:col-span-3">
            <div className="bg-polar-surface border border-polar-ink/20 rounded-sm p-6 flex flex-col gap-6 shadow-xl w-full">
              {/* Filter Header Indicator */}
              <div className="flex items-center justify-between pb-3 border-b border-polar-ink/20">
                <div className="w-28 h-4 rounded-sm bg-polar-page" />
                <div className="w-12 h-4 rounded-sm bg-polar-page" />
              </div>

              {/* Search Box Skeleton */}
              <div className="flex flex-col gap-2">
                <div className="w-24 h-3 rounded-sm bg-polar-page" />
                <div className="w-full h-11 rounded-sm bg-polar-page border border-polar-ink/20" />
              </div>

              {/* Sort Dropdown Skeleton */}
              <div className="flex flex-col gap-2">
                <div className="w-20 h-3 rounded-sm bg-polar-page" />
                <div className="w-full h-11 rounded-sm bg-polar-page border border-polar-ink/20" />
              </div>

              {/* Reset Box Skeleton */}
              <div className="pt-2 border-t border-polar-ink/20">
                <div className="w-full h-9 rounded-sm bg-polar-page border border-polar-ink/20" />
              </div>
            </div>
          </div>

          {/* Right Column: Groups List Skeleton */}
          <div className="w-full lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
            {/* Metric Bar Skeleton */}
            <div className="flex items-center justify-between">
              <div className="w-48 h-3.5 rounded-sm bg-polar-surface" />
              <div className="w-24 h-3.5 rounded-sm bg-polar-surface" />
            </div>

            {/* 6 Row Skeletons (matches the default row view) */}
            <div className="flex flex-col gap-4 w-full">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="bg-polar-surface border border-polar-ink/20 rounded-sm p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl"
                >
                  {/* Left: Image, Title & Meta */}
                  <div className="flex items-center gap-3.5 min-w-0 md:w-1/3">
                    <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-sm bg-polar-page border border-polar-ink/20 shrink-0" />
                    <div className="space-y-1.5 min-w-0">
                      <div className="w-32 h-5 rounded-sm bg-polar-page" />
                      <div className="w-24 h-2.5 rounded-sm bg-polar-page" />
                    </div>
                  </div>

                  {/* Middle: Description */}
                  <div className="min-w-0 flex-1 md:px-4">
                    <div className="w-full h-3 rounded-sm bg-polar-page" />
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-16 h-8 rounded-sm bg-polar-page" />
                    <div className="w-20 h-8 rounded-sm bg-polar-page" />
                    <div className="w-20 h-8 rounded-sm bg-polar-page" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
