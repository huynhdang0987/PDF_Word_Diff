import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileSearch, ArrowRight, RefreshCcw, Loader2, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import {
  ApiError,
  useCompareDocuments,
  useSummarizeComparison,
} from "@workspace/api-client-react";

import { FileUploader } from "@/components/FileUploader";
import { CompareViewer } from "@/components/CompareViewer";
import { StatsBar } from "@/components/StatsBar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

function describeNetworkError(message: string): string {
  if (/failed to fetch|load failed|networkerror/i.test(message)) {
    return `${message} — Start the API on the proxied port (default PORT=3000), or set API_PROXY_TARGET when running Vite if the API uses another URL.`;
  }
  return message;
}

function describeCompareError(error: unknown): string {
  if (error instanceof ApiError && error.data && typeof error.data === "object" && "error" in error.data) {
    return String((error.data as { error: unknown }).error);
  }
  if (error instanceof Error) {
    return describeNetworkError(error.message);
  }
  return "An unexpected error occurred while comparing documents.";
}

export default function Home() {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const { toast } = useToast();

  const { mutate: compareDocs, data: compareResult, isPending, reset } = useCompareDocuments({
    mutation: {
      onSuccess: () => {
        setShowSummary(false);
      },
      onError: (error) => {
        toast({
          title: "Comparison Failed",
          description: describeCompareError(error),
          variant: "destructive",
        });
      },
    }
  });

  const { mutate: summarize, data: summaryResult, isPending: isSummarizing, reset: resetSummary } = useSummarizeComparison({
    mutation: {
      onSuccess: () => {
        setShowSummary(true);
      },
      onError: (error) => {
        let description = "Could not generate AI summary. Please try again.";
        if (error instanceof ApiError && error.data && typeof error.data === "object" && "error" in error.data) {
          description = String((error.data as { error: unknown }).error);
        } else if (error instanceof Error) {
          description = describeNetworkError(error.message);
        }
        toast({
          title: "Summary Failed",
          description,
          variant: "destructive",
        });
      },
    }
  });

  const handleCompare = () => {
    if (!file1 || !file2) return;
    compareDocs({ data: { file1, file2 } });
  };

  const handleSummarize = () => {
    if (!compareResult) return;
    const addedSamples = compareResult.rows
      .filter(r => r.right?.type === "added")
      .slice(0, 15)
      .map(r => r.right?.text ?? "");
    const removedSamples = compareResult.rows
      .filter(r => r.left?.type === "removed")
      .slice(0, 15)
      .map(r => r.left?.text ?? "");

    summarize({
      data: {
        leftFileName: compareResult.leftFileName,
        rightFileName: compareResult.rightFileName,
        addedLines: compareResult.stats.addedLines,
        removedLines: compareResult.stats.removedLines,
        equalLines: compareResult.stats.equalLines,
        addedSamples,
        removedSamples,
      }
    });
  };

  const handleReset = () => {
    setFile1(null);
    setFile2(null);
    setShowSummary(false);
    reset();
    resetSummary();
  };
s
  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-30 shadow-sm shadow-black/5">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-sm">
              <FileSearch className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">DocuMatch</h1>
          </div>
          {compareResult && (
            <Button variant="outline" size="sm" onClick={handleReset} className="gap-2">
              <RefreshCcw className="h-4 w-4" />
              So sánh mới
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {!compareResult && !isPending && (
            <motion.div
              key="upload-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="max-w-5xl mx-auto mt-8 sm:mt-16"
            >
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-foreground tracking-tight sm:text-4xl mb-4">
                  So sánh tài liệu chính xác
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Tải lên tài liệu gốc và tài liệu đã chỉnh sửa để xem ngay những điểm thêm, xoá và thay đổi theo từng dòng.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center bg-card p-6 sm:p-8 rounded-3xl shadow-xl shadow-black/5 border border-border">
                <FileUploader
                  label="Tài liệu gốc"
                  file={file1}
                  onFileSelect={setFile1}
                />
                
                <div className="flex justify-center py-4 md:py-0">
                  <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center border-4 border-card">
                    <ArrowRight className="h-5 w-5 text-muted-foreground hidden md:block" />
                    <ArrowRight className="h-5 w-5 text-muted-foreground block md:hidden rotate-90" />
                  </div>
                </div>

                <FileUploader
                  label="Tài liệu đã chỉnh sửa"
                  file={file2}
                  onFileSelect={setFile2}
                />
              </div>

              <div className="mt-8 flex justify-center">
                <Button
                  size="lg"
                  className="w-full sm:w-auto min-w-[200px] text-lg rounded-full"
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
              {/* Stats + AI button row */}
              <div className="flex items-start sm:items-center justify-between gap-4 mb-4 flex-wrap">
                <StatsBar stats={compareResult.stats} />
                <Button
                  onClick={handleSummarize}
                  disabled={isSummarizing}
                  className="gap-2 rounded-full flex-shrink-0"
                  variant="outline"
                >
                  {isSummarizing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      AI đang phân tích...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      Tóm tắt bằng AI
                    </>
                  )}
                </Button>
              </div>

              {/* AI Summary Panel */}
              <AnimatePresence>
                {summaryResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mb-4 overflow-hidden"
                  >
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-3">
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

              {/* Diff viewer */}
              <CompareViewer result={compareResult} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
