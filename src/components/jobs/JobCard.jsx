import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { MapPin, Calendar, ChevronRight, Tag } from "lucide-react";

const statusConfig = {
  received: { label: "Received", class: "bg-blue-50 text-blue-700 border-blue-200" },
  attempted: { label: "Attempted", class: "bg-amber-50 text-amber-700 border-amber-200" },
  served: { label: "Served", class: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  affidavit_completed: { label: "Affidavit Done", class: "bg-violet-50 text-violet-700 border-violet-200" },
  closed: { label: "Closed", class: "bg-slate-100 text-slate-600 border-slate-200" },
};

const tagColors = {
  urgent: "bg-red-50 text-red-600 border-red-200",
  subcontracted: "bg-blue-50 text-blue-600 border-blue-200",
  "repeat client": "bg-violet-50 text-violet-600 border-violet-200",
};

export default function JobCard({ job }) {
  const status = statusConfig[job.status] || statusConfig.received;
  const profit = (job.service_fee || 0) - (job.total_expenses || 0) - (job.subcontractor_cost || 0);

  return (
    <Link
      to={createPageUrl("JobDetail") + `?id=${job.id}`}
      className="block bg-white rounded-xl border border-slate-200/60 p-5 hover:shadow-md hover:border-slate-300/60 transition-all duration-200 group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-slate-800 group-hover:text-slate-900">{job.client_name}</h3>
            <Badge variant="secondary" className={`text-[10px] ${status.class}`}>{status.label}</Badge>
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {job.city}
            </span>
            <span className="capitalize">{job.document_type?.replace(/_/g, " ")}</span>
            {job.date_received && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(job.date_received), "MMM d")}
              </span>
            )}
          </div>
          {job.tags?.length > 0 && (
            <div className="flex gap-1.5 mt-2">
              {job.tags.map(tag => (
                <Badge key={tag} variant="outline" className={`text-[10px] ${tagColors[tag] || "bg-slate-50 text-slate-500 border-slate-200"}`}>
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-bold text-slate-900">${(job.service_fee || 0).toFixed(0)}</p>
          <p className={`text-xs font-medium mt-0.5 ${profit >= 0 ? "text-emerald-600" : "text-red-500"}`}>
            {profit >= 0 ? "+" : ""}${profit.toFixed(0)} profit
          </p>
          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 ml-auto mt-2" />
        </div>
      </div>
    </Link>
  );
}