import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { FileText, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface FileUploaderProps {
  label: string;
  file: File | null;
  onFileSelect: (file: File | null) => void;
  accept?: Record<string, string[]>;
}

export function FileUploader({ label, file, onFileSelect, accept }: FileUploaderProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept || {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/msword": [".doc"],
    },
    maxFiles: 1,
  });

  if (file) {
    return (
      <div className="relative flex flex-col items-center justify-center w-full p-8 rounded-2xl border-2 border-primary/20 bg-primary/5 transition-all">
        <div className="absolute top-4 right-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onFileSelect(null);
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
          <FileText className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-sm font-semibold text-foreground truncate max-w-full px-4">
          {file.name}
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          {(file.size / 1024 / 1024).toFixed(2)} MB
        </p>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "flex flex-col items-center justify-center w-full p-10 rounded-2xl border-2 border-dashed transition-all cursor-pointer",
        isDragActive
          ? "border-primary bg-primary/5"
          : "border-border bg-card hover:bg-secondary/50 hover:border-primary/50"
      )}
    >
      <input {...getInputProps()} />
      <div className="h-16 w-16 bg-secondary rounded-full flex items-center justify-center mb-4 transition-transform duration-200 group-hover:scale-110">
        <UploadCloud className={cn("h-8 w-8", isDragActive ? "text-primary" : "text-muted-foreground")} />
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1">{label}</h3>
      <p className="text-sm text-muted-foreground text-center">
        Drag & drop your file here or click to browse
      </p>
      <p className="text-xs text-muted-foreground/70 mt-4">
        Supports PDF, DOCX
      </p>
    </div>
  );
}
