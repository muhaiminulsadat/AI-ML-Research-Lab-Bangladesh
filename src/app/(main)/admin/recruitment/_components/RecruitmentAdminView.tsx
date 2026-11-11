"use client";

import { useState, useEffect, useRef } from "react";
import RecruitmentStatsGrid from "./RecruitmentStatsGrid";
import RecruitmentAdminFilter from "./RecruitmentAdminFilter";
import RecruitmentTable from "./RecruitmentTable";
import ApplicantDetailSheet from "./ApplicantDetailSheet";
import { adminGetRecruitmentApplications } from "@/actions/recruitment.action";
import { RecruitmentStats } from "@/constants/recruitment";

interface RecruitmentAdminViewProps {
  initialApplications: any[];
  initialStats: RecruitmentStats;
}

export default function RecruitmentAdminView({
  initialApplications,
  initialStats,
}: RecruitmentAdminViewProps) {
  const [applications, setApplications] = useState(initialApplications);
  const [stats, setStats] = useState(initialStats);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [division, setDivision] = useState("all");
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const isFirstRender = useRef(true);

  const fetchFiltered = async (s: string, st: string, div: string) => {
    const res = await adminGetRecruitmentApplications({
      search: s,
      status: st,
      division: div,
    });
    if (res.success && res.data) {
      setApplications(res.data.applications);
      setStats(res.data.stats);
    }
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetchFiltered(search, status, division);
    }, 250);

    return () => clearTimeout(timer);
  }, [search, status, division]);

  const handleDataRefresh = () => {
    fetchFiltered(search, status, division);
    setSelectedApp(null);
  };

  return (
    <div className="space-y-5">
      <RecruitmentStatsGrid
        stats={stats}
        activeStatus={status}
        onSelectStatus={setStatus}
      />
      <RecruitmentAdminFilter
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        division={division}
        onDivisionChange={setDivision}
      />
      <RecruitmentTable
        applications={applications}
        onSelectApplication={(app) => setSelectedApp(app)}
      />
      <ApplicantDetailSheet
        application={selectedApp}
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        onUpdated={handleDataRefresh}
      />
    </div>
  );
}
