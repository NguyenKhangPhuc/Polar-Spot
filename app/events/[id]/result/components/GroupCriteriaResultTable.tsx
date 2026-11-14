"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { GroupFinalScore } from "@/app/types/final_score";
import { formatScore } from "@/lib/utils";

interface GroupCriteriaResultTableProps {
  filteredScores: GroupFinalScore[];
  userId: string | null;
}

export function GroupCriteriaResultTable({
  filteredScores,
  userId,
}: GroupCriteriaResultTableProps) {
  const router = useRouter();

  const uniqueCriteriaList = useMemo(() => {
    const criteriaMap = new Map<string, string>();
    filteredScores.forEach((group) => {
      (group.criteria || []).forEach((crit) => {
        if (crit.criteria_id && !criteriaMap.has(crit.criteria_id)) {
          criteriaMap.set(crit.criteria_id, crit.criteria_name || "UNNAMED CRITERIA");
        }
      });
    });
    return Array.from(criteriaMap.entries()).map(([id, name]) => ({
      id,
      name,
    }));
  }, [filteredScores]);

  return (
    <div className="flex flex-col gap-4 font-mono text-xs">
      {/* Section Header */}
      <div className="flex items-center gap-2.5 text-xs font-mono font-bold text-polar-ink uppercase tracking-widest select-none">
        <span className="text-polar-accent-text">FINAL RESULT</span>
        <span className="text-[10px] text-polar-subtle font-normal">
          ({filteredScores.length} {filteredScores.length === 1 ? "ENTRY" : "ENTRIES"})
        </span>
      </div>

      {/* Scrollable Table Container */}
      <div className="bg-polar-surface border border-polar-ink/10 rounded-sm overflow-x-auto shadow-xl">
        <table className="w-full border-collapse font-mono text-[10px] text-polar-muted text-left min-w-[750px]">
          <thead>
            <tr className="border-b border-polar-ink/10 bg-polar-page text-polar-subtle select-none text-[8.5px] uppercase tracking-wider font-bold">
              <th className="p-4 font-bold text-center w-14">NO</th>
              <th className="p-4 font-bold min-w-[180px]">GROUP NAME</th>
              {uniqueCriteriaList.map((crit) => (
                <th
                  key={crit.id}
                  className="p-4 text-center whitespace-nowrap min-w-[130px] align-top"
                >
                  <div className="flex flex-col items-center justify-start text-center w-full">
                    <span className="block font-bold text-polar-subtle text-[8.5px] uppercase tracking-wider text-center" title={crit.name}>
                      {crit.name.toUpperCase()}
                    </span>
                    <span className="block text-[7.5px] font-medium text-polar-subtle/70 mt-0.5 text-center uppercase tracking-widest">
                      AVG SCORE
                    </span>
                  </div>
                </th>
              ))}
              <th className="p-4 font-bold text-center w-28 whitespace-nowrap align-top">
                <div className="flex flex-col items-center justify-start text-center w-full">
                  <span className="block font-bold text-polar-subtle text-[8.5px] uppercase tracking-wider text-center">
                    GRADERS
                  </span>
                  <span className="block text-[7.5px] font-medium text-polar-subtle/70 mt-0.5 text-center uppercase tracking-widest">
                    COUNT
                  </span>
                </div>
              </th>
              <th className="p-4 font-bold text-center w-32 whitespace-nowrap align-top">
                <div className="flex flex-col items-center justify-start text-center w-full">
                  <span className="block font-bold text-polar-accent-text text-[8.5px] uppercase tracking-wider text-center">
                    YOUR SCORE
                  </span>
                  <span className="block text-[7.5px] font-medium text-polar-subtle/70 mt-0.5 text-center uppercase tracking-widest">
                    YOUR AVERAGE
                  </span>
                </div>
              </th>
              <th className="p-4 font-bold text-center w-36 whitespace-nowrap align-top">
                <div className="flex flex-col items-center justify-start text-center w-full">
                  <span className="block font-bold text-polar-subtle text-[8.5px] uppercase tracking-wider text-center">
                    FINAL SCORE
                  </span>
                  <span className="block text-[7.5px] font-medium text-polar-accent-text mt-0.5 text-center uppercase tracking-widest">
                    (AVERAGE)
                  </span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {filteredScores.length > 0 ? (
                filteredScores.map((score, index) => {
                  const groupName = score.group_name || "UNREGISTERED GROUP";

                  // Extract or fallback-calculate graders count
                  let gradersCount = typeof score.total_graders === "number" ? score.total_graders : 0;
                  if (typeof score.total_graders !== "number") {
                    const uniqueGraders = new Set<string>();
                    (score.criteria || []).forEach((crit) => {
                      (crit.graders || []).forEach((g) => {
                        if (g?.user_id) uniqueGraders.add(g.user_id);
                      });
                    });
                    gradersCount = uniqueGraders.size;
                  }

                  // Extract or fallback-calculate user final score
                  let userFinalScore: number | null =
                    typeof score.user_final_score === "number" ? score.user_final_score : null;
                  if (userFinalScore === null && userId) {
                    const userGrades: number[] = [];
                    (score.criteria || []).forEach((crit) => {
                      const userGradeObj = crit.graders?.find((g) => g.user_id === userId);
                      if (userGradeObj && typeof userGradeObj.grade === "number") {
                        userGrades.push(userGradeObj.grade);
                      }
                    });
                    if (userGrades.length > 0) {
                      userFinalScore = userGrades.reduce((sum, g) => sum + g, 0) / userGrades.length;
                    }
                  }

                  return (
                    <motion.tr
                      key={score.group_id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2, delay: index * 0.02 }}
                      onClick={() => router.push(`/groups/${score.group_id}/grading`)}
                      className="border-b border-polar-ink/10 last:border-0 hover:bg-polar-ink/[0.04] transition-colors cursor-pointer group select-none"
                    >
                      {/* Index / NO */}
                      <td className="p-4 text-center font-bold text-polar-subtle">
                        {String(index + 1).padStart(3, "0")}
                      </td>

                      {/* Group Name Column */}
                      <td className="p-4 text-polar-ink font-bold whitespace-nowrap">
                        <span className="group-hover:text-polar-accent-text transition-colors">
                          {groupName}
                        </span>
                      </td>

                      {/* Criteria Score Columns */}
                      {uniqueCriteriaList.map((crit) => {
                        const cell = score.criteria?.find(
                          (c) => c.criteria_id === crit.id
                        );
                        const userGradeObj = cell?.graders?.find(
                          (g) => userId && g.user_id === userId
                        );
                        const userGrade = userGradeObj?.grade;

                        return (
                          <td
                            key={crit.id}
                            className="p-4 text-center whitespace-nowrap"
                          >
                            <div className="flex flex-col items-center justify-center gap-1">
                              {/* Average Score */}
                              <span className="font-bold text-[10px] text-polar-ink">
                                {formatScore(cell?.avg_score, 2)}
                              </span>

                              {/* Logged-in User Evaluation Grade Badge */}
                              <span className="text-[8px] font-mono tracking-wider uppercase">
                                {userGrade !== undefined && userGrade !== null ? (
                                  <span className="inline-block px-1.5 py-0.5 rounded-sm bg-polar-page text-polar-accent-text border border-polar-ink/10 font-bold">
                                    YOURS: {formatScore(userGrade, 2)}
                                  </span>
                                ) : (
                                  <span className="text-polar-subtle/50 font-medium text-[8px]">
                                    NOT GRADED
                                  </span>
                                )}
                              </span>
                            </div>
                          </td>
                        );
                      })}

                      {/* Graders Count Column */}
                      <td className="p-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5 font-mono">
                          <span className="font-bold text-[10px] text-polar-ink">
                            {gradersCount}
                          </span>
                          <span className="text-[7.5px] font-medium text-polar-subtle uppercase tracking-wider">
                            {gradersCount === 1 ? "PERSON" : "PEOPLE"}
                          </span>
                        </div>
                      </td>

                      {/* Logged-in User Final Score */}
                      <td className="p-4 text-center whitespace-nowrap font-bold">
                        {userFinalScore !== null ? (
                          <span className="inline-block px-2.5 py-1 rounded-sm bg-polar-page border border-polar-accent/30 text-polar-accent-text font-bold text-[9px] shadow-sm">
                            {formatScore(userFinalScore, 2)}
                          </span>
                        ) : (
                          <span className="text-polar-subtle/50 font-medium text-[8px] uppercase tracking-wider">
                            NOT GRADED
                          </span>
                        )}
                      </td>

                      {/* Overall Average Final Score */}
                      <td className="p-4 text-center w-36 whitespace-nowrap font-bold">
                        <span className="inline-block px-3 py-1 rounded-sm bg-polar-page border border-polar-ink/10 text-polar-accent-text font-bold text-[9px] shadow-sm">
                          {formatScore(score.final_avg_score, 2)}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={5 + uniqueCriteriaList.length}
                    className="p-12 text-center text-polar-subtle select-none text-xs font-mono"
                  >
                    NO GROUP SCORE ENTRIES MATCHING ACTIVE FILTER PARAMETERS
                  </td>
                </tr>
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default GroupCriteriaResultTable;
