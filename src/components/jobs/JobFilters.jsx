import React from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function JobFilters({ filters, onChange }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  const hasFilters = filters.search || filters.status !== "all" || filters.city || filters.dateFrom || filters.dateTo;

  const clearAll = () => onChange({ search: "", status: "all", city: "", dateFrom: "", dateTo: "" });

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-4 space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search client, city, address..."
            value={filters.search}
            onChange={(e) => update("search", e.target.value)}
            className="pl-9 border-slate-200"
          />
        </div>
        <Select value={filters.status} onValueChange={(v) => update("status", v)}>
          <SelectTrigger className="w-full sm:w-44 border-slate-200">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="received">Received</SelectItem>
            <SelectItem value="attempted">Attempted</SelectItem>
            <SelectItem value="served">Served</SelectItem>
            <SelectItem value="affidavit_completed">Affidavit Done</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          type="text"
          placeholder="Filter by city"
          value={filters.city}
          onChange={(e) => update("city", e.target.value)}
          className="border-slate-200"
        />
        <Input
          type="date"
          placeholder="From date"
          value={filters.dateFrom}
          onChange={(e) => update("dateFrom", e.target.value)}
          className="border-slate-200"
        />
        <Input
          type="date"
          placeholder="To date"
          value={filters.dateTo}
          onChange={(e) => update("dateTo", e.target.value)}
          className="border-slate-200"
        />
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearAll} className="text-slate-400 hover:text-slate-600 shrink-0">
            <X className="w-4 h-4 mr-1" /> Clear
          </Button>
        )}
      </div>
    </div>
  );
}