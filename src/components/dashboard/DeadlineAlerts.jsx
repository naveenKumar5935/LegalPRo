import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Clock, AlertTriangle, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format, differenceInDays, isPast } from "date-fns";

export default function DeadlineAlerts({ jobs }) {
  const today = new Date();
  
  const deadlineJobs = jobs
    .filter(j => j.deadline && j.status !== "closed" && j.status !== "affidavit_completed")
    .map(j => ({
      ...j,
      daysLeft: differenceInDays(new Date(j.deadline), today),
      isOverdue: isPast(new Date(j.deadline))
    }))
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 5);

  const pendingAffidavits = jobs.filter(j => j.status === "served").slice(0, 5);

  if (deadlineJobs.length === 0 && pendingAffidavits.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {deadlineJobs.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/60 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-700">Upcoming Deadlines</h3>
          </div>
          <div className="space-y-3">
            {deadlineJobs.map(job => (
              <Link
                key={job.id}
                to={createPageUrl("JobDetail") + `?id=${job.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors group"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-700 truncate group-hover:text-slate-900">{job.client_name}</p>
                  <p className="text-xs text-slate-400 truncate">{job.city} · {job.document_type}</p>
                </div>
                <Badge
                  variant="secondary"
                  className={`ml-2 text-xs shrink-0 ${
                    job.isOverdue
                      ? "bg-red-50 text-red-600 border-red-200"
                      : job.daysLeft <= 3
                      ? "bg-amber-50 text-amber-600 border-amber-200"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  {job.isOverdue ? "Overdue" : `${job.daysLeft}d left`}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      )}

      {pendingAffidavits.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/60 p-5">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-violet-500" />
            <h3 className="text-sm font-semibold text-slate-700">Pending Affidavits</h3>
          </div>
          <div className="space-y-3">
            {pendingAffidavits.map(job => (
              <Link
                key={job.id}
                to={createPageUrl("JobDetail") + `?id=${job.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors group"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate group-hover:text-slate-900">{job.client_name}</p>
                  <p className="text-xs text-slate-400">{job.document_type} · Served</p>
                </div>
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}