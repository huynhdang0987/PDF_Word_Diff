import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileSearch, ArrowRight, RefreshCcw, Loader2, Sparkles, ChevronDown, ChevronUp, History, PanelLeftOpen, PanelLeftClose } from "lucide-react";
import { useCompareDocuments, useSummarizeComparison } from "@workspace/api-client-react";
import type { CompareResult } from "@workspace/api-client-react";

import { FileUploader } from "@/components/FileUploader";
import { CompareViewer } from "@/components/CompareViewer";
import { StatsBar } from "@/components/StatsBar";
import { HistoryPanel } from "@/components/HistoryPanel";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Home() {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeHistoryId, setActiveHistoryId] = useState<number | undefined>();
  const [manualResult, setManualResult] = useState<CompareResult | null>(null);
  const { toast } = useToast();

  const { mutate: compareDocs, data: compareResultRaw, isPending, reset } = useCompareDocuments({
    mutation: {
      onSuccess: () => {
        setShowSummary(false);
        setManualResult(null);
        setActiveHistoryId(undefined);
      },
      onError: (error) => {
        toast({
          title: "So sánh thất bại",
          description: error.error?.error || "Đã xảy ra lỗi không mong muốn.",
          variant: "destructive",
        });
      }
    }
  });

  const compareResult: CompareResult | undefined = manualResult ?? compareResultRaw;

  const { mutate: summarize, data: summaryResult, isPending: isSummarizing, reset: resetSummary } = useSummarizeComparison({
    mutation: {
      onSuccess: () => setShowSummary(true),
      onError: () => {
        toast({
          title: "Tóm tắt thất bại",
          description: "Không thể tạo tóm tắt AI. Vui lòng thử lại.",
          variant: "destructive",
        });
      }
    }
  });

  const handleCompare = () => {
    if (!file1 || !file2) return;
    compareDocs({ data: { file1, file2 } });
  };

  const handleLoadFromHistory = (result: CompareResult) => {
    setManualResult(result);
    setShowSummary(false);
    resetSummary();
  };

  const handleSummarize = () => {
    if (!compareResult) return;
    summarize({
      data: {
        leftFileName: compareResult.leftFileName,
        rightFileName: compareResult.rightFileName,
        addedLines: compareResult.stats.addedLines,
        removedLines: compareResult.stats.removedLines,
        equalLines: compareResult.stats.equalLines,
        addedSamples: compareResult.rows.filter(r => r.right?.type === "added").slice(0, 15).map(r => r.right?.text ?? ""),
        removedSamples: compareResult.rows.filter(r => r.left?.type === "removed").slice(0, 15).map(r => r.left?.text ?? ""),
      }
    });
  };

  const handleReset = () => {
    setFile1(null);
    setFile2(null);
    setShowSummary(false);
    setManualResult(null);
    setActiveHistoryId(undefined);
    reset();
    resetSummary();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-30 shadow-sm shadow-black/5 flex-shrink-0">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-slate-100 transition-colors"
              title={sidebarOpen ? "Ẩn lịch sử" : "Hiện lịch sử"}
            >
              {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-sm">
                <FileSearch className="h-4 w-4" />
              </div>
              <h1 className="text-lg font-bold tracking-tight text-foreground">DocuMatch</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {compareResult && (
              <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5 h-8 text-xs">
                <RefreshCcw className="h-3.5 w-3.5" />
                So sánh mới
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden max-w-[1800px] mx-auto w-full">
        {/* Sidebar — History */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              key="sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="flex-shrink-0 border-r border-border bg-white overflow-hidden flex flex-col"
              style={{ minHeight: "calc(100vh - 56px)" }}
            >
              <div className="flex items-center gap-2 px-3 py-3 border-b border-border">
                <History className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">Lịch sử</span>
              </div>
              <div className="flex-1 overflow-hidden">
                <HistoryPanel
                  onLoad={handleLoadFromHistory}
                  activeId={activeHistoryId}
                />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 min-w-0">
          <AnimatePresence mode="wait">
            {!compareResult && !isPending && (
              <motion.div
                key="upload-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="max-w-4xl mx-auto mt-6 sm:mt-12"
              >
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold text-foreground tracking-tight sm:text-4xl mb-3">
                    So sánh tài liệu chính xác
                  </h2>
                  <p className="text-base text-muted-foreground max-w-xl mx-auto">
                    Tải lên tài liệu gốc và tài liệu đã chỉnh sửa để xem ngay những điểm thêm, xoá và thay đổi theo từng dòng.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-5 items-center bg-card p-6 rounded-3xl shadow-xl shadow-black/5 border border-border">
                  <FileUploader label="Tài liệu gốc" file={file1} onFileSelect={setFile1} />
                  <div className="flex justify-center py-3 md:py-0">
                    <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center border-4 border-card">
                      <ArrowRight className="h-4 w-4 text-muted-foreground hidden md:block" />
                      <ArrowRight className="h-4 w-4 text-muted-foreground md:hidden rotate-90" />
                    </div>
                  </div>
                  <FileUploader label="Tài liệu đã chỉnh sửa" file={file2} onFileSelect={setFile2} />
                </div>

                <div className="mt-6 flex justify-center">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto min-w-[180px] text-base rounded-full"
                    disabled={!file1 || !file2}
                    onClick={handleCompare}
                  >
                    So sánh tài liệu
                  </Button>
                </div>
              </motion.div>
            )}

            {isPending && (
              <motion.div
                key="loading-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center min-h-[50vh]"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                  <Loader2 className="h-12 w-12 text-primary animate-spin relative z-10" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-foreground">Đang phân tích tài liệu</h3>
                <p className="text-muted-foreground mt-2">Trích xuất văn bản và tính toán sự khác biệt...</p>
              </motion.div>
            )}

            {compareResult && (
              <motion.div
                key="result-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                {/* Stats + AI button */}
                <div className="flex items-start sm:items-center justify-between gap-3 mb-4 flex-wrap">
                  <StatsBar stats={compareResult.stats} />
                  <Button
                    onClick={handleSummarize}
                    disabled={isSummarizing}
                    className="gap-2 rounded-full flex-shrink-0 h-9 text-sm"
                    variant="outline"
                  >
                    {isSummarizing ? (
                      <><Loader2 className="h-3.5 w-3.5 animate-spin" />AI đang phân tích...</>
                    ) : (
                      <><Sparkles className="h-3.5 w-3.5 text-amber-500" />Tóm tắt bằng AI</>
                    )}
                  </Button>
                </div>

                {/* AI Summary */}
                <AnimatePresence>
                  {summaryResult && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mb-4 overflow-hidden"
                    >
                      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-amber-500" />
                            <span className="font-semibold text-amber-900 text-sm">Tóm tắt bằng AI</span>
                          </div>
                          <button
                            onClick={() => setShowSummary(!showSummary)}
                            className="text-amber-700 hover:text-amber-900 transition-colors"
                          >
                            {showSummary ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </div>
                        {showSummary && (
                          <div className="text-amber-900 text-sm leading-relaxed whitespace-pre-wrap">
                            {summaryResult.summary}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <CompareViewer result={compareResult} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
