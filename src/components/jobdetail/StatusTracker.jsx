import React from "react";
import { Check } from "lucide-react";

const STATUSES = [
  { key: "received", label: "Received" },
  { key: "attempted", label: "Attempted" },
  { key: "served", label: "Served" },
  { key: "affidavit_completed", label: "Affidavit" },
  { key: "closed", label: "Closed" },
];

export default function StatusTracker({ currentStatus, onStatusChange }) {
  const currentIndex = STATUSES.findIndex(s => s.key === currentStatus);

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
      <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-4">Status</h3>
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {STATUSES.map((status, i) => {
          const isCompleted = i < currentIndex;
          const isCurrent = i === currentIndex;
          const isClickable = i <= currentIndex + 1;

          return (
            <React.Fragment key={status.key}>
              <button
                onClick={() => isClickable && onStatusChange(status.key)}
                disabled={!isClickable}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isCurrent
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm"
                    : isCompleted
                    ? "bg-slate-100 text-slate-600"
                    : "text-slate-300"
                } ${isClickable && !isCurrent ? "hover:bg-slate-50 cursor-pointer" : ""} ${!isClickable ? "cursor-default" : ""}`}
              >
                {isCompleted && <Check className="w-3 h-3 text-emerald-500" />}
                {status.label}
              </button>
              {i < STATUSES.length - 1 && (
                <div className={`w-4 h-px shrink-0 ${i < currentIndex ? "bg-emerald-300" : "bg-slate-200"}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}