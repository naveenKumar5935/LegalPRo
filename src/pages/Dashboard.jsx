import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  DollarSign,
  Briefcase,
  TrendingUp,
  Receipt,
  Users,
  CheckCircle2,
  Loader2,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import KpiCard from "../components/dashboard/KpiCard";
import DeadlineAlerts from "../components/dashboard/DeadlineAlerts";
import RecentJobsTable from "../components/dashboard/RecentJobsTable";
import SettingsQuickView from "../components/dashboard/SettingsQuickView";

export default function Dashboard() {
  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => base44.entities.Job.list("-created_date", 200),
  });

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const all = await base44.entities.Settings.list();
      return all[0];
    },
  });

  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const monthJobs = jobs.filter(j => {
    const d = new Date(j.created_date);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  });

  const totalRevenue = monthJobs.reduce((s, j) => s + (j.service_fee || 0), 0);
  const totalExpenses = monthJobs.reduce((s, j) => s + (j.total_expenses || 0), 0);
  const totalSubcontractor = monthJobs.reduce((s, j) => s + (j.subcontractor_cost || 0), 0);
  const netProfit = totalRevenue - totalExpenses - totalSubcontractor;
  const inProgress = jobs.filter(j => !["closed", "affidavit_completed"].includes(j.status)).length;
  const completed = jobs.filter(j => j.status === "closed").length;

  if (jobsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            {now.toLocaleDateString("en-US", { month: "long", year: "numeric" })} overview
          </p>
        </div>
        <Link to={createPageUrl("NewJob")}>
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
            <Plus className="w-4 h-4 mr-2" />
            New Job
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          subtitle={`${monthJobs.length} jobs this month`}
          icon={DollarSign}
          color="emerald"
        />
        <KpiCard
          title="Expenses"
          value={`$${totalExpenses.toLocaleString()}`}
          subtitle="All job expenses"
          icon={Receipt}
          color="amber"
        />
        <KpiCard
          title="Subcontractors"
          value={`$${totalSubcontractor.toLocaleString()}`}
          subtitle="Paid out"
          icon={Users}
          color="blue"
        />
        <KpiCard
          title="Net Profit"
          value={`$${netProfit.toLocaleString()}`}
          subtitle={totalRevenue > 0 ? `${((netProfit / totalRevenue) * 100).toFixed(0)}% margin` : "—"}
          icon={TrendingUp}
          color={netProfit >= 0 ? "emerald" : "red"}
        />
      </div>

      {/* Status row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard title="Total Jobs" value={jobs.length} icon={Briefcase} color="slate" />
        <KpiCard title="In Progress" value={inProgress} icon={Briefcase} color="blue" />
        <KpiCard title="Completed" value={completed} icon={CheckCircle2} color="emerald" />
      </div>

      {/* Content grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentJobsTable jobs={jobs} />
        </div>
        <div className="space-y-6">
          <DeadlineAlerts jobs={jobs} />
          <SettingsQuickView settings={settings} />
        </div>
      </div>
    </div>
  );
}