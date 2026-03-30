import React from "react";
import { type CompareResultStats } from "@workspace/api-client-react";
import { FileDiff, CheckCircle2, PlusCircle, MinusCircle, AlertCircle } from "lucide-react";
import { Card } from "./ui/card";

interface StatsBarProps {
  stats: CompareResultStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <Card className="flex flex-wrap items-center gap-6 p-4 mb-6 rounded-2xl shadow-sm border-border bg-white/50 backdrop-blur-sm">
      <div className="flex items-center gap-2 pr-6 border-r border-border">
        <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
          <FileDiff className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Lines</p>
          <p className="text-xl font-bold text-foreground">{stats.totalLines}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-slate-400" />
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Unchanged</p>
          <p className="text-lg font-semibold text-slate-700">{stats.equalLines}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <PlusCircle className="h-5 w-5 text-emerald-500" />
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Added</p>
          <p className="text-lg font-semibold text-emerald-700">{stats.addedLines}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <MinusCircle className="h-5 w-5 text-rose-500" />
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Removed</p>
          <p className="text-lg font-semibold text-rose-700">{stats.removedLines}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <AlertCircle className="h-5 w-5 text-amber-500" />
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Modified</p>
          <p className="text-lg font-semibold text-amber-700">{stats.changedLines}</p>
        </div>
      </div>
    </Card>
  );
}
