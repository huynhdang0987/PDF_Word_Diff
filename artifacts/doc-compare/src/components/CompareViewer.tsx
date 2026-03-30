import React from "react";
import { type CompareResult, type DiffSegment } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface CompareViewerProps {
  result: CompareResult;
}

export function CompareViewer({ result }: CompareViewerProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border rounded-2xl overflow-hidden shadow-sm border border-border">
      {/* Left Document */}
      <div className="bg-card flex flex-col h-[calc(100vh-280px)] min-h-[500px]">
        <div className="p-4 border-b border-border bg-slate-50/50 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="flex-shrink-0 inline-block px-2 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded-md uppercase tracking-wide">
              Original
            </span>
            <h3 className="font-semibold text-foreground truncate" title={result.left.fileName}>
              {result.left.fileName}
            </h3>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto font-mono text-[13px] leading-relaxed relative">
          <DocumentContent segments={result.left.segments} />
        </div>
      </div>

      {/* Right Document */}
      <div className="bg-card flex flex-col h-[calc(100vh-280px)] min-h-[500px]">
        <div className="p-4 border-b border-border bg-slate-50/50 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="flex-shrink-0 inline-block px-2 py-1 bg-primary/10 text-primary text-xs font-bold rounded-md uppercase tracking-wide">
              Modified
            </span>
            <h3 className="font-semibold text-foreground truncate" title={result.right.fileName}>
              {result.right.fileName}
            </h3>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto font-mono text-[13px] leading-relaxed relative">
          <DocumentContent segments={result.right.segments} />
        </div>
      </div>
    </div>
  );
}

function DocumentContent({ segments }: { segments: DiffSegment[] }) {
  return (
    <div className="py-4">
      {segments.map((segment, i) => (
        <div
          key={i}
          className={cn(
            "flex px-4 py-0.5 whitespace-pre-wrap word-break hover:bg-slate-50 transition-colors",
            {
              "bg-emerald-50/50 text-emerald-900 hover:bg-emerald-100/50": segment.type === "added",
              "bg-rose-50/50 text-rose-900 hover:bg-rose-100/50": segment.type === "removed",
              "bg-amber-50/50 text-amber-900 hover:bg-amber-100/50": segment.type === "changed",
              "text-slate-700": segment.type === "equal",
            }
          )}
        >
          <div
            className={cn(
              "w-12 flex-shrink-0 text-right pr-4 select-none opacity-50 text-xs pt-[2px]",
              {
                "text-emerald-700 font-medium opacity-100": segment.type === "added",
                "text-rose-700 font-medium opacity-100": segment.type === "removed",
                "text-amber-700 font-medium opacity-100": segment.type === "changed",
              }
            )}
          >
            {segment.lineNumber}
          </div>
          <div className="flex-1 min-w-0">
            {segment.type === "added" && <span className="absolute left-[3.25rem] text-emerald-500 select-none">+</span>}
            {segment.type === "removed" && <span className="absolute left-[3.25rem] text-rose-500 select-none">-</span>}
            {segment.type === "changed" && <span className="absolute left-[3.25rem] text-amber-500 select-none">~</span>}
            <span className={cn(
              segment.type !== "equal" && "ml-4 inline-block",
              segment.type === "removed" && "line-through opacity-70"
            )}>
              {segment.text || "\n"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
