import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ChevronRight } from "lucide-react";

const statusConfig = {
  received: { label: "Received", class: "bg-blue-50 text-blue-700 border-blue-200" },
  attempted: { label: "Attempted", class: "bg-amber-50 text-amber-700 border-amber-200" },
  served: { label: "Served", class: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  affidavit_completed: { label: "Affidavit Done", class: "bg-violet-50 text-violet-700 border-violet-200" },
  closed: { label: "Closed", class: "bg-slate-100 text-slate-600 border-slate-200" },
};

export default function RecentJobsTable({ jobs }) {
  const recentJobs = [...jobs].sort((a, b) => new Date(b.created_date) - new Date(a.created_date)).slice(0, 8);

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">Recent Jobs</h3>
          <Link to={createPageUrl("Jobs")} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">
            View all →
          </Link>
        </div>
      </div>
      <div className="divide-y divide-slate-50">
        {recentJobs.map(job => {
          const status = statusConfig[job.status] || statusConfig.received;
          return (
            <Link
              key={job.id}
              to={createPageUrl("JobDetail") + `?id=${job.id}`}
              className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50/50 transition-colors group"
            >
              <div className="flex-1 min-w-0 mr-4">
                <p className="text-sm font-medium text-slate-700 truncate group-hover:text-slate-900">
                  {job.client_name}
                </p>
                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  {job.city} · {job.document_type?.replace(/_/g, " ")}
                  {job.date_received && ` · ${format(new Date(job.date_received), "MMM d")}`}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-semibold text-slate-900 hidden sm:block">
                  ${(job.service_fee || 0).toFixed(0)}
                </span>
                <Badge variant="secondary" className={`text-[10px] font-medium ${status.class}`}>
                  {status.label}
                </Badge>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 hidden sm:block" />
              </div>
            </Link>
          );
        })}
        {recentJobs.length === 0 && (
          <div className="px-5 py-8 text-center">
            <p className="text-sm text-slate-400">No jobs yet. Create your first job to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}