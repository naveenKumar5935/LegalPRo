import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Plus, Download, Loader2, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import JobFilters from "../components/jobs/JobFilters";
import JobCard from "../components/jobs/JobCard";

function exportCSV(jobs) {
  const headers = ["Client", "Document Type", "City", "Status", "Service Fee", "Expenses", "Subcontractor", "Net Profit", "Date Received", "Deadline"];
  const rows = jobs.map(j => [
    j.client_name,
    j.document_type,
    j.city,
    j.status,
    j.service_fee || 0,
    j.total_expenses || 0,
    j.subcontractor_cost || 0,
    (j.service_fee || 0) - (j.total_expenses || 0) - (j.subcontractor_cost || 0),
    j.date_received || "",
    j.deadline || ""
  ]);
  const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `jobs-export-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Jobs() {
  const [filters, setFilters] = useState({ search: "", status: "all", city: "", dateFrom: "", dateTo: "" });

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => base44.entities.Job.list("-created_date", 500),
  });

  const filtered = useMemo(() => {
    return jobs.filter(job => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match = [job.client_name, job.city, job.service_address, job.document_type]
          .filter(Boolean).some(f => f.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (filters.status !== "all" && job.status !== filters.status) return false;
      if (filters.city && !job.city?.toLowerCase().includes(filters.city.toLowerCase())) return false;
      if (filters.dateFrom && job.date_received && job.date_received < filters.dateFrom) return false;
      if (filters.dateTo && job.date_received && job.date_received > filters.dateTo) return false;
      return true;
    });
  }, [jobs, filters]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Jobs</h1>
          <p className="text-sm text-slate-400 mt-1">{jobs.length} total jobs</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportCSV(filtered)} className="text-slate-600">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Link to={createPageUrl("NewJob")}>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Job
            </Button>
          </Link>
        </div>
      </div>

      <JobFilters filters={filters} onChange={setFilters} />

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/60 p-12 text-center">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-400 mt-3">No jobs match your filters</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map(job => <JobCard key={job.id} job={job} />)}
        </div>
      )}
    </div>
  );
}