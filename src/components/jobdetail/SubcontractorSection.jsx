import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Users, Trash2, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function SubcontractorSection({ subcontractors, jobId, job }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", amount_paid: "", date_paid: new Date().toISOString().slice(0, 10), notes: "" });
  const qc = useQueryClient();

  const addMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.Subcontractor.create({ ...data, job_id: jobId });
      const newSubCost = (job.subcontractor_cost || 0) + data.amount_paid;
      const newProfit = (job.service_fee || 0) - (job.total_expenses || 0) - newSubCost;
      await base44.entities.Job.update(jobId, { subcontractor_cost: newSubCost, net_profit: newProfit });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subcontractors", jobId] });
      qc.invalidateQueries({ queryKey: ["job", jobId] });
      setShowForm(false);
      setForm({ name: "", amount_paid: "", date_paid: new Date().toISOString().slice(0, 10), notes: "" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (sub) => {
      await base44.entities.Subcontractor.delete(sub.id);
      const newSubCost = Math.max(0, (job.subcontractor_cost || 0) - (sub.amount_paid || 0));
      const newProfit = (job.service_fee || 0) - (job.total_expenses || 0) - newSubCost;
      await base44.entities.Job.update(jobId, { subcontractor_cost: newSubCost, net_profit: newProfit });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subcontractors", jobId] });
      qc.invalidateQueries({ queryKey: ["job", jobId] });
    },
  });

  const handleAdd = (e) => {
    e.preventDefault();
    addMutation.mutate({ ...form, amount_paid: parseFloat(form.amount_paid) || 0 });
  };

  const total = subcontractors.reduce((s, sub) => s + (sub.amount_paid || 0), 0);

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-semibold text-slate-700">Subcontractors</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-900">${total.toFixed(2)}</span>
          <Button size="sm" variant="outline" onClick={() => setShowForm(!showForm)} className="text-xs">
            <Plus className="w-3 h-3 mr-1" /> Add
          </Button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="p-4 bg-slate-50 rounded-lg mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
              required
              className="border-slate-200 bg-white text-sm"
            />
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="Amount paid"
              value={form.amount_paid}
              onChange={(e) => setForm(p => ({ ...p, amount_paid: e.target.value }))}
              required
              className="border-slate-200 bg-white text-sm"
            />
          </div>
          <Input
            type="date"
            value={form.date_paid}
            onChange={(e) => setForm(p => ({ ...p, date_paid: e.target.value }))}
            className="border-slate-200 bg-white text-sm"
          />
          <Textarea
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm(p => ({ ...p, notes: e.target.value }))}
            className="border-slate-200 bg-white text-sm min-h-[60px]"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={addMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {addMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Add"}
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {subcontractors.map(sub => (
          <div key={sub.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-slate-50 transition-colors group">
            <div>
              <p className="text-sm font-medium text-slate-700">{sub.name}</p>
              <p className="text-xs text-slate-400">
                {sub.date_paid && format(new Date(sub.date_paid), "MMM d, yyyy")}
                {sub.notes && ` · ${sub.notes}`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-900">${(sub.amount_paid || 0).toFixed(2)}</span>
              <Button
                variant="ghost"
                size="icon"
                className="w-7 h-7 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => deleteMutation.mutate(sub)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
        {subcontractors.length === 0 && !showForm && (
          <p className="text-xs text-slate-400 text-center py-4">No subcontractors assigned</p>
        )}
      </div>
    </div>
  );
}