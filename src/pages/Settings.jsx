import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Settings as SettingsIcon, Plus, X, Loader2, Save } from "lucide-react";

function TermList({ title, items, onAdd, onRemove }) {
  const [newItem, setNewItem] = useState("");

  const handleAdd = () => {
    if (newItem.trim()) {
      onAdd(newItem.trim().toLowerCase().replace(/\s+/g, "_"));
      setNewItem("");
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">{title}</h3>
      <div className="flex gap-2 mb-3">
        <Input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Add new term..."
          className="border-slate-200"
        />
        <Button size="sm" onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700 shrink-0">
          <Plus className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm group hover:border-slate-300 transition-colors"
          >
            <span className="text-slate-700 capitalize">{item.replace(/_/g, " ")}</span>
            <button
              onClick={() => onRemove(item)}
              className="text-slate-400 hover:text-red-500 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-xs text-slate-400 py-2">No terms added yet</p>
        )}
      </div>
    </div>
  );
}

export default function Settings() {
  const qc = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const all = await base44.entities.Settings.list();
      if (all.length === 0) {
        const newSettings = await base44.entities.Settings.create({
          document_types: ["summons", "claim", "notice", "subpoena", "complaint", "petition", "motion", "order", "writ", "other"],
          expense_categories: ["travel", "gas", "parking", "printing", "courier", "time_spent", "filing_fee", "other"],
          tags: ["urgent", "subcontracted", "repeat client"],
        });
        return newSettings;
      }
      return all[0];
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Settings.update(settings.id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });

  const handleAdd = (field, value) => {
    const current = settings[field] || [];
    if (!current.includes(value)) {
      updateMutation.mutate({ [field]: [...current, value] });
    }
  };

  const handleRemove = (field, value) => {
    const current = settings[field] || [];
    updateMutation.mutate({ [field]: current.filter(v => v !== value) });
  };

  if (isLoading || !settings) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
          <SettingsIcon className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Settings</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage dropdown terms and options</p>
        </div>
      </div>

      {updateMutation.isPending && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 flex items-center gap-2 text-sm text-emerald-700">
          <Loader2 className="w-4 h-4 animate-spin" />
          Saving changes...
        </div>
      )}

      <div className="grid gap-6">
        <TermList
          title="Document Types"
          items={settings.document_types || []}
          onAdd={(v) => handleAdd("document_types", v)}
          onRemove={(v) => handleRemove("document_types", v)}
        />
        <TermList
          title="Expense Categories"
          items={settings.expense_categories || []}
          onAdd={(v) => handleAdd("expense_categories", v)}
          onRemove={(v) => handleRemove("expense_categories", v)}
        />
        <TermList
          title="Job Tags"
          items={settings.tags || []}
          onAdd={(v) => handleAdd("tags", v)}
          onRemove={(v) => handleRemove("tags", v)}
        />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-700">
          <strong>Note:</strong> Changes are saved automatically. These terms will be available in all job and expense forms.
        </p>
      </div>
    </div>
  );
}