import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2, TrendingUp, MapPin, FileText, Receipt, BarChart3, Download } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

const PIE_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16", "#f97316"];

function ReportCard({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
      <div className="flex items-center gap-2 mb-5">
        <Icon className="w-4 h-4 text-slate-500" />
        <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function exportReportCSV(data, filename) {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const rows = data.map(r => headers.map(h => `"${r[h]}"`).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [timeRange, setTimeRange] = useState("6");

  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => base44.entities.Job.list("-created_date", 500),
  });

  const { data: expenses = [], isLoading: expLoading } = useQuery({
    queryKey: ["all-expenses"],
    queryFn: () => base44.entities.Expense.list("-created_date", 1000),
  });

  const monthsBack = parseInt(timeRange);

  const monthlyData = useMemo(() => {
    const data = [];
    for (let i = monthsBack - 1; i >= 0; i--) {
      const month = subMonths(new Date(), i);
      const start = startOfMonth(month);
      const end = endOfMonth(month);
      const monthJobs = jobs.filter(j => {
        const d = new Date(j.created_date);
        return d >= start && d <= end;
      });
      const revenue = monthJobs.reduce((s, j) => s + (j.service_fee || 0), 0);
      const exp = monthJobs.reduce((s, j) => s + (j.total_expenses || 0), 0);
      const sub = monthJobs.reduce((s, j) => s + (j.subcontractor_cost || 0), 0);
      data.push({
        month: format(month, "MMM yy"),
        revenue,
        expenses: exp,
        subcontractors: sub,
        profit: revenue - exp - sub,
        jobs: monthJobs.length,
      });
    }
    return data;
  }, [jobs, monthsBack]);

  const cityData = useMemo(() => {
    const map = {};
    jobs.forEach(j => {
      const city = j.city || "Unknown";
      if (!map[city]) map[city] = { city, revenue: 0, profit: 0, count: 0 };
      map[city].revenue += j.service_fee || 0;
      map[city].profit += (j.service_fee || 0) - (j.total_expenses || 0) - (j.subcontractor_cost || 0);
      map[city].count++;
    });
    return Object.values(map).sort((a, b) => b.profit - a.profit).slice(0, 10);
  }, [jobs]);

  const docTypeData = useMemo(() => {
    const map = {};
    jobs.forEach(j => {
      const type = j.document_type || "other";
      if (!map[type]) map[type] = { name: type.replace(/_/g, " "), revenue: 0, profit: 0, count: 0 };
      map[type].revenue += j.service_fee || 0;
      map[type].profit += (j.service_fee || 0) - (j.total_expenses || 0) - (j.subcontractor_cost || 0);
      map[type].count++;
    });
    return Object.values(map).sort((a, b) => b.profit - a.profit);
  }, [jobs]);

  const expenseCategories = useMemo(() => {
    const map = {};
    expenses.forEach(e => {
      const cat = e.category || "other";
      if (!map[cat]) map[cat] = { name: cat.replace(/_/g, " "), value: 0, count: 0 };
      map[cat].value += e.amount || 0;
      map[cat].count++;
    });
    return Object.values(map).sort((a, b) => b.value - a.value);
  }, [expenses]);

  if (jobsLoading || expLoading) {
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Reports</h1>
          <p className="text-sm text-slate-400 mt-1">Financial performance & insights</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-36 border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">Last 3 months</SelectItem>
              <SelectItem value="6">Last 6 months</SelectItem>
              <SelectItem value="12">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => exportReportCSV(monthlyData, "monthly-report")}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Monthly Profit Chart */}
      <ReportCard title="Monthly Profit" icon={TrendingUp}>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} tickFormatter={v => `$${v}`} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}
                formatter={(v) => [`$${v.toFixed(0)}`, undefined]}
              />
              <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} name="Revenue" />
              <Bar dataKey="expenses" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Expenses" />
              <Bar dataKey="profit" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Profit" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ReportCard>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profit by City */}
        <ReportCard title="Profit by City" icon={MapPin}>
          <div className="space-y-3">
            {cityData.map((c, i) => {
              const maxProfit = Math.max(...cityData.map(d => d.profit), 1);
              return (
                <div key={c.city} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600 font-medium">{c.city}</span>
                    <span className="text-slate-900 font-semibold">${c.profit.toFixed(0)}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max((c.profit / maxProfit) * 100, 4)}%`,
                        backgroundColor: PIE_COLORS[i % PIE_COLORS.length],
                      }}
                    />
                  </div>
                  <p className="text-xs text-slate-400">{c.count} jobs · ${c.revenue.toFixed(0)} revenue</p>
                </div>
              );
            })}
            {cityData.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No data yet</p>}
          </div>
        </ReportCard>

        {/* Expense Categories */}
        <ReportCard title="Expenses by Category" icon={Receipt}>
          {expenseCategories.length > 0 ? (
            <div className="flex flex-col items-center">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategories}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                      nameKey="name"
                    >
                      {expenseCategories.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-3 justify-center mt-3">
                {expenseCategories.map((cat, i) => (
                  <div key={cat.name} className="flex items-center gap-1.5 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-slate-500 capitalize">{cat.name}</span>
                    <span className="font-medium text-slate-700">${cat.value.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-6">No expenses recorded</p>
          )}
        </ReportCard>
      </div>

      {/* Most Profitable Document Types */}
      <ReportCard title="Profit by Document Type" icon={FileText}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Type</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Jobs</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Revenue</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Profit</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Avg Profit</th>
              </tr>
            </thead>
            <tbody>
              {docTypeData.map(d => (
                <tr key={d.name} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-3 font-medium text-slate-700 capitalize">{d.name}</td>
                  <td className="py-2.5 px-3 text-right text-slate-500">{d.count}</td>
                  <td className="py-2.5 px-3 text-right text-slate-700 font-medium">${d.revenue.toFixed(0)}</td>
                  <td className={`py-2.5 px-3 text-right font-semibold ${d.profit >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                    ${d.profit.toFixed(0)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-500">
                    ${d.count > 0 ? (d.profit / d.count).toFixed(0) : "0"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {docTypeData.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No data yet</p>}
        </div>
      </ReportCard>
    </div>
  );
}