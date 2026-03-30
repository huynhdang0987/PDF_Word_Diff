import React, { useState } from "react";
import { History, Trash2, FileText, Clock, Plus, Minus, Loader2 } from "lucide-react";
import { useListHistory, useDeleteHistoryItem, getHistoryItem } from "@workspace/api-client-react";
import type { CompareResult, HistoryItem } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface HistoryPanelProps {
  onLoad: (result: CompareResult) => void;
  activeId?: number;
}

export function HistoryPanel({ onLoad, activeId }: HistoryPanelProps) {
  const { data, refetch } = useListHistory();
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const { mutate: deleteItem } = useDeleteHistoryItem({
    mutation: { onSuccess: () => refetch() }
  });

  const handleLoad = async (id: number) => {
    setLoadingId(id);
    try {
      const item = await getHistoryItem(id);
      onLoad({
        leftFileName: item.leftFileName,
        rightFileName: item.rightFileName,
        rows: item.rows,
        stats: item.stats,
      } as CompareResult);
    } finally {
      setLoadingId(null);
    }
  };

  const items = data?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
          <History className="h-5 w-5 text-slate-400" />
        </div>
        <p className="text-sm font-medium text-slate-600">Chưa có lịch sử</p>
        <p className="text-xs text-slate-400 mt-1">Lịch sử so sánh sẽ được lưu tự động</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-3 py-2 border-b border-border bg-slate-50/80 flex items-center">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {items.length} lần so sánh
        </span>
      </div>
      <div className="flex-1 overflow-y-auto divide-y divide-border/50">
        {items.map((item: HistoryItem) => (
          <HistoryEntry
            key={item.id}
            item={item}
            isActive={item.id === activeId}
            isLoading={loadingId === item.id}
            onLoad={() => handleLoad(item.id)}
            onDelete={(e) => {
              e.stopPropagation();
              deleteItem({ id: item.id });
            }}
          />
        ))}
      </div>
    </div>
  );
}

function HistoryEntry({
  item,
  isActive,
  isLoading,
  onLoad,
  onDelete,
}: {
  item: HistoryItem;
  isActive: boolean;
  isLoading: boolean;
  onLoad: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  const date = new Date(item.createdAt);
  const dateStr = date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  const timeStr = date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

  return (
    <button
      onClick={onLoad}
      disabled={isLoading}
      className={cn(
        "w-full text-left px-3 py-3 hover:bg-slate-50 transition-colors group relative",
        isActive && "bg-primary/5 border-l-2 border-l-primary"
      )}
    >
      <div className="flex items-start gap-2 pr-7">
        <div className="flex-shrink-0 mt-0.5">
          {isLoading ? (
            <Loader2 className="h-4 w-4 text-primary animate-spin" />
          ) : (
            <FileText className="h-4 w-4 text-slate-400" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-foreground truncate" title={item.leftFileName}>
            {item.leftFileName}
          </p>
          <p className="text-xs text-muted-foreground truncate mt-0.5" title={item.rightFileName}>
            ↳ {item.rightFileName}
          </p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="flex items-center gap-0.5 text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1 rounded">
              <Plus className="h-2.5 w-2.5" />{item.stats.addedLines}
            </span>
            <span className="flex items-center gap-0.5 text-[10px] text-rose-600 font-semibold bg-rose-50 px-1 rounded">
              <Minus className="h-2.5 w-2.5" />{item.stats.removedLines}
            </span>
            <span className="flex items-center gap-0.5 text-[10px] text-slate-400 ml-auto">
              <Clock className="h-2.5 w-2.5" />
              {dateStr} {timeStr}
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={onDelete}
        className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-500"
        title="Xoá"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </button>
  );
}
