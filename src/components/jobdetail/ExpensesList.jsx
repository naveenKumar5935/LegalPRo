import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Receipt, Loader2 } from "lucide-react";
import { format } from "date-fns";

const DEFAULT_CATEGORIES = ["travel", "gas", "parking", "printing", "courier", "time_spent", "filing_fee", "other"];

export default function ExpensesList({ expenses, jobId, job }) {
  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const all = await base44.entities.Settings.list();
      return all[0] || { expense_categories: DEFAULT_CATEGORIES };
    },
  });

  const categories = (settings?.expense_categories || DEFAULT_CATEGORIES).map(c => ({ value: c, label: c.replace(/_/g, " ") }));
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: "travel", amount: "", description: "", date: new Date().toISOString().slice(0, 10) });
  const qc = useQueryClient();

  const addMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.Expense.create({ ...data, job_id: jobId });
      const newTotal = (job.total_expenses || 0) + data.amount;
      const newProfit = (job.service_fee || 0) - newTotal - (job.subcontractor_cost || 0);
      await base44.entities.Job.update(jobId, { total_expenses: newTotal, net_profit: newProfit });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses", jobId] });
      qc.invalidateQueries({ queryKey: ["job", jobId] });
      setShowForm(false);
      setForm({ category: "travel", amount: "", description: "", date: new Date().toISOString().slice(0, 10) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (expense) => {
      await base44.entities.Expense.delete(expense.id);
      const newTotal = Math.max(0, (job.total_expenses || 0) - (expense.amount || 0));
      const newProfit = (job.service_fee || 0) - newTotal - (job.subcontractor_cost || 0);
      await base44.entities.Job.update(jobId, { total_expenses: newTotal, net_profit: newProfit });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses", jobId] });
      qc.invalidateQueries({ queryKey: ["job", jobId] });
    },
  });

  const handleAdd = (e) => {
    e.preventDefault();
    addMutation.mutate({ ...form, amount: parseFloat(form.amount) || 0 });
  };

  const total = expenses.reduce((s, e) => s + (e.amount || 0), 0);

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Receipt className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-slate-700">Expenses</h3>
          <span className="text-xs text-slate-400">({expenses.length})</span>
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
            <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v }))}>
              <SelectTrigger className="border-slate-200 bg-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c.value} value={c.value} className="capitalize">{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) => setForm(p => ({ ...p, amount: e.target.value }))}
              required
              className="border-slate-200 bg-white text-sm"
            />
          </div>
          <Input
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
            className="border-slate-200 bg-white text-sm"
          />
          <Input
            type="date"
            value={form.date}
            onChange={(e) => setForm(p => ({ ...p, date: e.target.value }))}
            className="border-slate-200 bg-white text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={addMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {addMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Add Expense"}
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {expenses.map(exp => (
          <div key={exp.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-slate-50 transition-colors group">
            <div>
              <p className="text-sm font-medium text-slate-700 capitalize">{exp.category?.replace(/_/g, " ")}</p>
              <p className="text-xs text-slate-400">
                {exp.description && `${exp.description} · `}
                {exp.date && format(new Date(exp.date), "MMM d, yyyy")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-900">${(exp.amount || 0).toFixed(2)}</span>
              <Button
                variant="ghost"
                size="icon"
                className="w-7 h-7 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => deleteMutation.mutate(exp)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
        {expenses.length === 0 && !showForm && (
          <p className="text-xs text-slate-400 text-center py-4">No expenses recorded yet</p>
        )}
      </div>
    </div>
  );
}