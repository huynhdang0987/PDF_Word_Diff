import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileSearch, ArrowRight, RefreshCcw, Loader2 } from "lucide-react";
import { useCompareDocuments } from "@workspace/api-client-react";

import { FileUploader } from "@/components/FileUploader";
import { CompareViewer } from "@/components/CompareViewer";
import { StatsBar } from "@/components/StatsBar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const { toast } = useToast();

  const { mutate: compareDocs, data: compareResult, isPending, reset } = useCompareDocuments({
    mutation: {
      onError: (error) => {
        toast({
          title: "Comparison Failed",
          description: error.error?.error || "An unexpected error occurred while comparing documents.",
          variant: "destructive",
        });
      }
    }
  });

  const handleCompare = () => {
    if (!file1 || !file2) return;
    compareDocs({ data: { file1, file2 } });
  };

  const handleReset = () => {
    setFile1(null);
    setFile2(null);
    reset();
  };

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
              New Comparison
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
                  Compare Documents with Precision
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Upload your original and modified documents to instantly visualize additions, deletions, and modifications line by line.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center bg-card p-6 sm:p-8 rounded-3xl shadow-xl shadow-black/5 border border-border">
                <FileUploader
                  label="Original Document"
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
                  label="Modified Document"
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
                  Compare Documents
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
              <h3 className="mt-6 text-xl font-semibold text-foreground">Analyzing Documents</h3>
              <p className="text-muted-foreground mt-2">Extracting text and calculating differences...</p>
            </motion.div>
          )}

          {compareResult && (
            <motion.div
              key="result-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <StatsBar stats={compareResult.stats} />
              <CompareViewer result={compareResult} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
