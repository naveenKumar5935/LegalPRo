import React from "react";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";

export default function ProfitSummary({ job }) {
  const fee = job.service_fee || 0;
  const expenses = job.total_expenses || 0;
  const subCost = job.subcontractor_cost || 0;
  const profit = fee - expenses - subCost;
  const margin = fee > 0 ? (profit / fee) * 100 : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
      <div className="flex items-center gap-2 mb-4">
        <DollarSign className="w-4 h-4 text-emerald-500" />
        <h3 className="text-sm font-semibold text-slate-700">Profit Summary</h3>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-slate-500">Service Fee</span>
          <span className="text-sm font-semibold text-slate-900">${fee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-slate-500">Expenses</span>
          <span className="text-sm font-medium text-red-500">-${expenses.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-slate-500">Subcontractors</span>
          <span className="text-sm font-medium text-red-500">-${subCost.toFixed(2)}</span>
        </div>
        <div className="border-t border-slate-100 pt-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-slate-700">Net Profit</span>
            <div className="flex items-center gap-1.5">
              {profit >= 0 ? (
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )}
              <span className={`text-lg font-bold ${profit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                ${profit.toFixed(2)}
              </span>
            </div>
          </div>
          {fee > 0 && (
            <p className="text-xs text-slate-400 text-right mt-1">{margin.toFixed(0)}% margin</p>
          )}
        </div>
      </div>
    </div>
  );
}