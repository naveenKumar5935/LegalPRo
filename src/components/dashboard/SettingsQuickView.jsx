import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Settings, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function SettingsQuickView({ settings }) {
  if (!settings) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-violet-500" />
          <h3 className="text-sm font-semibold text-slate-700">Quick Settings</h3>
        </div>
        <Link to={createPageUrl("Settings")}>
          <Button variant="ghost" size="sm" className="text-xs text-slate-500 hover:text-slate-700">
            Manage <ChevronRight className="w-3 h-3 ml-1" />
          </Button>
        </Link>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Document Types ({settings.document_types?.length || 0})</p>
          <div className="flex flex-wrap gap-1.5">
            {settings.document_types?.slice(0, 5).map((type, i) => (
              <Badge key={i} variant="outline" className="text-[10px] bg-slate-50 text-slate-600 border-slate-200 capitalize">
                {type.replace(/_/g, " ")}
              </Badge>
            ))}
            {settings.document_types?.length > 5 && (
              <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-400 border-slate-200">
                +{settings.document_types.length - 5} more
              </Badge>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Expense Categories ({settings.expense_categories?.length || 0})</p>
          <div className="flex flex-wrap gap-1.5">
            {settings.expense_categories?.slice(0, 5).map((cat, i) => (
              <Badge key={i} variant="outline" className="text-[10px] bg-amber-50 text-amber-600 border-amber-200 capitalize">
                {cat.replace(/_/g, " ")}
              </Badge>
            ))}
            {settings.expense_categories?.length > 5 && (
              <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-400 border-slate-200">
                +{settings.expense_categories.length - 5} more
              </Badge>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Tags ({settings.tags?.length || 0})</p>
          <div className="flex flex-wrap gap-1.5">
            {settings.tags?.map((tag, i) => (
              <Badge key={i} variant="outline" className="text-[10px] bg-emerald-50 text-emerald-600 border-emerald-200">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}