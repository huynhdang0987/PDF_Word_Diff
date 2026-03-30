import React from "react";
import { type CompareResult, type DiffCell } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface CompareViewerProps {
  result: CompareResult;
}

export function CompareViewer({ result }: CompareViewerProps) {
  return (
    <div className="rounded-2xl overflow-hidden border border-border shadow-md bg-card">
      {/* File name headers */}
      <div className="grid grid-cols-2 divide-x divide-border border-b border-border bg-slate-50">
        <FileHeader label="Original" fileName={result.leftFileName} side="left" />
        <FileHeader label="Modified" fileName={result.rightFileName} side="right" />
      </div>

      {/* Diff table */}
      <div className="overflow-auto max-h-[calc(100vh-320px)] min-h-[400px]">
        <table className="w-full border-collapse font-mono text-[13px] leading-5">
          <colgroup>
            {/* Left line number */}
            <col style={{ width: "3rem" }} />
            {/* Left content */}
            <col style={{ width: "50%" }} />
            {/* Right line number */}
            <col style={{ width: "3rem" }} />
            {/* Right content */}
            <col style={{ width: "50%" }} />
          </colgroup>
          <tbody>
            {result.rows.map((row, i) => (
              <DiffTableRow key={i} left={row.left} right={row.right} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FileHeader({ label, fileName, side }: { label: string; fileName: string; side: "left" | "right" }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 overflow-hidden">
      <span
        className={cn(
          "flex-shrink-0 inline-block px-2 py-0.5 text-xs font-bold rounded uppercase tracking-wide",
          side === "left"
            ? "bg-rose-100 text-rose-700"
            : "bg-emerald-100 text-emerald-700"
        )}
      >
        {label}
      </span>
      <span className="font-semibold text-foreground text-sm truncate" title={fileName}>
        {fileName}
      </span>
    </div>
  );
}

function DiffTableRow({ left, right }: { left?: DiffCell; right?: DiffCell }) {
  const isEqual = left?.type === "equal" && right?.type === "equal";

  return (
    <tr className={cn("group", isEqual && "hover:bg-slate-50/80")}>
      {/* Left line number */}
      <td
        className={cn(
          "select-none text-right pr-3 pl-2 py-[2px] text-[11px] border-r border-border/60 align-top",
          getCellBg(left?.type, true),
          left ? "text-slate-500" : "text-transparent"
        )}
      >
        {left?.lineNumber ?? ""}
      </td>

      {/* Left content */}
      <td
        className={cn(
          "py-[2px] pl-1 pr-4 border-r-2 border-border align-top whitespace-pre-wrap break-all",
          getCellBg(left?.type, false)
        )}
      >
        <CellContent cell={left} />
      </td>

      {/* Right line number */}
      <td
        className={cn(
          "select-none text-right pr-3 pl-2 py-[2px] text-[11px] border-r border-border/60 align-top",
          getCellBg(right?.type, true),
          right ? "text-slate-500" : "text-transparent"
        )}
      >
        {right?.lineNumber ?? ""}
      </td>

      {/* Right content */}
      <td
        className={cn(
          "py-[2px] pl-1 pr-4 align-top whitespace-pre-wrap break-all",
          getCellBg(right?.type, false)
        )}
      >
        <CellContent cell={right} />
      </td>
    </tr>
  );
}

function CellContent({ cell }: { cell?: DiffCell }) {
  if (!cell) {
    return <span className="block text-slate-200 select-none">​</span>;
  }
  return (
    <span className="flex gap-1 items-start">
      <span
        className={cn(
          "flex-shrink-0 font-bold select-none w-3 text-center",
          cell.type === "added" && "text-emerald-600",
          cell.type === "removed" && "text-rose-500",
          cell.type === "equal" && "invisible"
        )}
      >
        {cell.type === "added" ? "+" : cell.type === "removed" ? "−" : "+"}
      </span>
      <span
        className={cn(
          "flex-1 min-w-0",
          cell.type === "removed" && "text-rose-900",
          cell.type === "added" && "text-emerald-900",
          cell.type === "equal" && "text-slate-700"
        )}
      >
        {cell.text || " "}
      </span>
    </span>
  );
}

function getCellBg(type?: string, isLineNum?: boolean): string {
  if (!type) {
    return isLineNum ? "bg-slate-50" : "bg-slate-50";
  }
  switch (type) {
    case "added":
      return isLineNum ? "bg-emerald-100" : "bg-emerald-50";
    case "removed":
      return isLineNum ? "bg-rose-100" : "bg-rose-50";
    default:
      return isLineNum ? "bg-slate-50" : "";
  }
}
