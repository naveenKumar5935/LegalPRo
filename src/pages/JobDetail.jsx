import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Pencil, Trash2, Loader2, MapPin, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format, differenceInDays } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import StatusTracker from "../components/jobdetail/StatusTracker";
import ProfitSummary from "../components/jobdetail/ProfitSummary";
import ExpensesList from "../components/jobdetail/ExpensesList";
import SubcontractorSection from "../components/jobdetail/SubcontractorSection";
import FileUploader from "../components/jobdetail/FileUploader";
import JobForm from "../components/jobs/JobForm";

export default function JobDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const jobId = urlParams.get("id");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => base44.entities.Job.filter({ id: jobId }).then(r => r[0]),
    enabled: !!jobId,
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ["expenses", jobId],
    queryFn: () => base44.entities.Expense.filter({ job_id: jobId }, "-created_date"),
    enabled: !!jobId,
  });

  const { data: subcontractors = [] } = useQuery({
    queryKey: ["subcontractors", jobId],
    queryFn: () => base44.entities.Subcontractor.filter({ job_id: jobId }, "-created_date"),
    enabled: !!jobId,
  });

  const statusMutation = useMutation({
    mutationFn: (status) => base44.entities.Job.update(jobId, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["job", jobId] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      for (const e of expenses) await base44.entities.Expense.delete(e.id);
      for (const s of subcontractors) await base44.entities.Subcontractor.delete(s.id);
      await base44.entities.Job.delete(jobId);
    },
    onSuccess: () => navigate(createPageUrl("Jobs")),
  });

  const handleUpdate = async (data) => {
    setIsUpdating(true);
    const newProfit = (data.service_fee || 0) - (job.total_expenses || 0) - (job.subcontractor_cost || 0);
    await base44.entities.Job.update(jobId, { ...data, net_profit: newProfit });
    qc.invalidateQueries({ queryKey: ["job", jobId] });
    setIsEditing(false);
    setIsUpdating(false);
  };

  if (isLoading || !job) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
      </div>
    );
  }

  const daysLeft = job.deadline ? differenceInDays(new Date(job.deadline), new Date()) : null;

  const tagColors = {
    urgent: "bg-red-50 text-red-600 border-red-200",
    subcontracted: "bg-blue-50 text-blue-600 border-blue-200",
    "repeat client": "bg-violet-50 text-violet-600 border-violet-200",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link to={createPageUrl("Jobs")}>
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600 mt-0.5">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{job.client_name}</h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-slate-400 flex-wrap">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {job.service_address}, {job.city}
              </span>
              {job.date_received && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {format(new Date(job.date_received), "MMM d, yyyy")}
                </span>
              )}
              {daysLeft !== null && (
                <span className={`flex items-center gap-1 ${daysLeft < 0 ? "text-red-500" : daysLeft <= 3 ? "text-amber-500" : ""}`}>
                  <Clock className="w-3.5 h-3.5" />
                  {daysLeft < 0 ? "Overdue" : `${daysLeft} days left`}
                </span>
              )}
            </div>
            <div className="flex gap-2 mt-2 flex-wrap">
              <Badge variant="outline" className="text-xs capitalize bg-slate-50">{job.document_type?.replace(/_/g, " ")}</Badge>
              {job.tags?.map(tag => (
                <Badge key={tag} variant="outline" className={`text-xs ${tagColors[tag] || ""}`}>{tag}</Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
            <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this job?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the job and all associated expenses and subcontractor records.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => deleteMutation.mutate()} className="bg-red-600 hover:bg-red-700">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Edit form */}
      {isEditing && (
        <div className="bg-white rounded-xl border border-slate-200/60 p-6">
          <JobForm initialData={job} onSubmit={handleUpdate} isSubmitting={isUpdating} />
        </div>
      )}

      {/* Status */}
      <StatusTracker currentStatus={job.status} onStatusChange={(s) => statusMutation.mutate(s)} />

      {/* Content grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ExpensesList expenses={expenses} jobId={jobId} job={job} />
          <SubcontractorSection subcontractors={subcontractors} jobId={jobId} job={job} />
          <FileUploader fileUrls={job.file_urls} jobId={jobId} />
        </div>
        <div className="space-y-6">
          <ProfitSummary job={job} />
          {job.notes && (
            <div className="bg-white rounded-xl border border-slate-200/60 p-5">
              <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Notes</h3>
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{job.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}