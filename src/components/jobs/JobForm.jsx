import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Save, Loader2 } from "lucide-react";

const DEFAULT_DOC_TYPES = ["summons", "claim", "notice", "subpoena", "complaint", "petition", "motion", "order", "writ", "other"];
const DEFAULT_TAGS = ["urgent", "subcontracted", "repeat client"];

export default function JobForm({ initialData, onSubmit, isSubmitting }) {
  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const all = await base44.entities.Settings.list();
      return all[0] || { document_types: DEFAULT_DOC_TYPES, tags: DEFAULT_TAGS };
    },
  });

  const DOC_TYPES = settings?.document_types || DEFAULT_DOC_TYPES;
  const TAGS = settings?.tags || DEFAULT_TAGS;
  const [form, setForm] = useState({
    client_name: "",
    document_type: "summons",
    service_address: "",
    city: "",
    date_received: new Date().toISOString().slice(0, 10),
    deadline: "",
    service_fee: "",
    notes: "",
    tags: [],
    ...initialData,
    service_fee: initialData?.service_fee?.toString() || "",
  });

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const toggleTag = (tag) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      service_fee: parseFloat(form.service_fee) || 0,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Client Name *</Label>
          <Input
            value={form.client_name}
            onChange={(e) => update("client_name", e.target.value)}
            required
            placeholder="Enter client name"
            className="border-slate-200"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Document Type *</Label>
          <Select value={form.document_type} onValueChange={(v) => update("document_type", v)}>
            <SelectTrigger className="border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOC_TYPES.map(type => (
                <SelectItem key={type} value={type} className="capitalize">{type.replace(/_/g, " ")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Service Address *</Label>
          <Input
            value={form.service_address}
            onChange={(e) => update("service_address", e.target.value)}
            required
            placeholder="Full address"
            className="border-slate-200"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">City *</Label>
          <Input
            value={form.city}
            onChange={(e) => update("city", e.target.value)}
            required
            placeholder="City"
            className="border-slate-200"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Date Received</Label>
          <Input
            type="date"
            value={form.date_received}
            onChange={(e) => update("date_received", e.target.value)}
            className="border-slate-200"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Deadline</Label>
          <Input
            type="date"
            value={form.deadline}
            onChange={(e) => update("deadline", e.target.value)}
            className="border-slate-200"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-medium text-slate-600">Service Fee ($) *</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={form.service_fee}
            onChange={(e) => update("service_fee", e.target.value)}
            required
            placeholder="0.00"
            className="border-slate-200"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-medium text-slate-600">Tags</Label>
        <div className="flex flex-wrap gap-2">
          {TAGS.map(tag => (
            <Badge
              key={tag}
              variant="outline"
              className={`cursor-pointer transition-all text-xs ${
                form.tags.includes(tag)
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
              }`}
              onClick={() => toggleTag(tag)}
            >
              {tag}
              {form.tags.includes(tag) && <X className="w-3 h-3 ml-1" />}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-medium text-slate-600">Notes</Label>
        <Textarea
          value={form.notes}
          onChange={(e) => update("notes", e.target.value)}
          placeholder="Add any notes about this job..."
          className="border-slate-200 min-h-[80px]"
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {initialData ? "Update Job" : "Create Job"}
        </Button>
      </div>
    </form>
  );
}