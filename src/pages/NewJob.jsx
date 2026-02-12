import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import JobForm from "../components/jobs/JobForm";

export default function NewJob() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data) => {
    setIsSubmitting(true);
    const job = await base44.entities.Job.create({
      ...data,
      status: "received",
      total_expenses: 0,
      subcontractor_cost: 0,
      net_profit: data.service_fee,
    });
    navigate(createPageUrl("JobDetail") + `?id=${job.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to={createPageUrl("Jobs")}>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">New Job</h1>
          <p className="text-sm text-slate-400 mt-0.5">Enter the job details below</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/60 p-6">
        <JobForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </div>
    </div>
  );
}