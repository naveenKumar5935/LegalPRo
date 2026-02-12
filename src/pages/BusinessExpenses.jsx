import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Receipt,
  Plus,
  Trash2,
  Loader2,
  Calendar,
  DollarSign,
  Download,
  X
} from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const CATEGORIES = [
  { value: "ad_spend", label: "Ad Spend", color: "bg-purple-50 text-purple-600 border-purple-200" },
  { value: "hosting", label: "Hosting", color: "bg-blue-50 text-blue-600 border-blue-200" },
  { value: "domain", label: "Domain", color: "bg-cyan-50 text-cyan-600 border-cyan-200" },
  { value: "software", label: "Software", color: "bg-indigo-50 text-indigo-600 border-indigo-200" },
  { value: "insurance", label: "Insurance", color: "bg-emerald-50 text-emerald-600 border-emerald-200" },
  { value: "office_rent", label: "Office Rent", color: "bg-amber-50 text-amber-600 border-amber-200" },
  { value: "equipment", label: "Equipment", color: "bg-slate-50 text-slate-600 border-slate-200" },
  { value: "professional_fees", label: "Professional Fees", color: "bg-violet-50 text-violet-600 border-violet-200" },
  { value: "marketing", label: "Marketing", color: "bg-pink-50 text-pink-600 border-pink-200" },
  { value: "other", label: "Other", color: "bg-gray-50 text-gray-600 border-gray-200" },
];

function ExpenseForm({ onSubmit, onCancel, isSubmitting }) {
  const [form, setForm] = useState({
    category: "ad_spend",
    amount: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
    vendor: "",
    recurring: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, amount: parseFloat(form.amount) || 0 });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Category *</Label>
          <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v }))}>
            <SelectTrigger className="border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(cat => (
                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Amount ($) *</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={form.amount}
            onChange={(e) => setForm(p => ({ ...p, amount: e.target.value }))}
            required
            placeholder="0.00"
            className="border-slate-200"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-medium text-slate-600">Vendor / Service Provider</Label>
        <Input
          value={form.vendor}
          onChange={(e) => setForm(p => ({ ...p, vendor: e.target.value }))}
          placeholder="e.g., Google Ads, Bluehost"
          className="border-slate-200"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-medium text-slate-600">Description</Label>
        <Textarea
          value={form.description}
          onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
          placeholder="Add details about this expense..."
          className="border-slate-200 min-h-[60px]"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Date *</Label>
          <Input
            type="date"
            value={form.date}
            onChange={(e) => setForm(p => ({ ...p, date: e.target.value }))}
            required
            className="border-slate-200"
          />
        </div>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={form.recurring}
              onCheckedChange={(checked) => setForm(p => ({ ...p, recurring: checked }))}
            />
            <span className="text-sm text-slate-600">Recurring expense</span>
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700">
          {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
          Add Expense
        </Button>
      </div>
    </form>
  );
}

function exportCSV(expenses) {
  const headers = ["Date", "Category", "Vendor", "Description", "Amount", "Recurring"];
  const rows = expenses.map(e => [
    e.date,
    CATEGORIES.find(c => c.value === e.category)?.label || e.category,
    e.vendor || "",
    e.description || "",
    e.amount || 0,
    e.recurring ? "Yes" : "No"
  ]);
  const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `business-expenses-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function BusinessExpenses() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");
  const qc = useQueryClient();

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ["business-expenses"],
    queryFn: () => base44.entities.BusinessExpense.list("-date", 500),
  });

  const addMutation = useMutation({
    mutationFn: (data) => base44.entities.BusinessExpense.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["business-expenses"] });
      setDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.BusinessExpense.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["business-expenses"] }),
  });

  const filtered = filterCategory === "all" 
    ? expenses 
    : expenses.filter(e => e.category === filterCategory);

  const totalExpenses = filtered.reduce((sum, e) => sum + (e.amount || 0), 0);

  const now = new Date();
  const thisMonth = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthTotal = thisMonth.reduce((sum, e) => sum + (e.amount || 0), 0);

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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Business Expenses</h1>
          <p className="text-sm text-slate-400 mt-1">Track non-job-specific expenses</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportCSV(filtered)}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" /> Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>New Business Expense</DialogTitle>
              </DialogHeader>
              <ExpenseForm
                onSubmit={(data) => addMutation.mutate(data)}
                onCancel={() => setDialogOpen(false)}
                isSubmitting={addMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/60 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Receipt className="w-4 h-4 text-slate-400" />
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Expenses</p>
          </div>
          <p className="text-2xl font-bold text-slate-900">{expenses.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-5">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-red-500" />
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">This Month</p>
          </div>
          <p className="text-2xl font-bold text-red-600">${monthTotal.toFixed(0)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-5">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-slate-400" />
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Filtered Total</p>
          </div>
          <p className="text-2xl font-bold text-slate-900">${totalExpenses.toFixed(0)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-emerald-500" />
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Recurring</p>
          </div>
          <p className="text-2xl font-bold text-emerald-600">
            {expenses.filter(e => e.recurring).length}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-slate-200/60 p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm text-slate-500 font-medium">Filter:</span>
          <Button
            variant={filterCategory === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterCategory("all")}
            className={filterCategory === "all" ? "bg-emerald-600 hover:bg-emerald-700" : ""}
          >
            All ({expenses.length})
          </Button>
          {CATEGORIES.map(cat => {
            const count = expenses.filter(e => e.category === cat.value).length;
            return (
              <Button
                key={cat.value}
                variant="outline"
                size="sm"
                onClick={() => setFilterCategory(cat.value)}
                className={filterCategory === cat.value ? "border-emerald-500 text-emerald-700" : ""}
              >
                {cat.label} ({count})
              </Button>
            );
          })}
        </div>
      </div>

      {/* Expenses List */}
      <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
        <div className="divide-y divide-slate-50">
          {filtered.map(expense => {
            const category = CATEGORIES.find(c => c.value === expense.category);
            return (
              <div
                key={expense.id}
                className="flex items-center justify-between p-5 hover:bg-slate-50/50 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <Badge variant="secondary" className={`text-xs ${category?.color || ""}`}>
                      {category?.label || expense.category}
                    </Badge>
                    {expense.recurring && (
                      <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-600 border-emerald-200">
                        Recurring
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-700">
                    {expense.vendor || "No vendor specified"}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {expense.description && `${expense.description} · `}
                    {format(new Date(expense.date), "MMM d, yyyy")}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-lg font-bold text-red-600">
                    ${(expense.amount || 0).toFixed(2)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-8 h-8 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deleteMutation.mutate(expense.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="p-12 text-center">
              <Receipt className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-400">No expenses recorded yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}