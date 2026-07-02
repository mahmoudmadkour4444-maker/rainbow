// Developed by Mahmoud - @MCV_M
// File chip rendered inline when the assistant emitted a file (placeholder [[TITO_FILE:n]]).

"use client";

import { FileCode, Download, Eye } from "lucide-react";
import { shortenPath } from "@/lib/file-parser";
import type { WorkspaceFile } from "@/lib/types";
import { toast } from "sonner";

interface FileChipProps {
  file: WorkspaceFile;
  onOpen?: (file: WorkspaceFile) => void;
}

export function FileChip({ file, onOpen }: FileChipProps) {
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const blob = new Blob([file.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.path.split("/").pop() || "file.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`نزّلنا ${shortenPath(file.path)}`);
  };

  return (
    <div
      onClick={() => onOpen?.(file)}
      className="my-2 group flex items-center gap-3 px-3 py-2.5 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 cursor-pointer transition"
    >
      <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
        <FileCode size={18} className="text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate" dir="ltr">
          {shortenPath(file.path)}
        </div>
        <div className="text-xs text-muted-foreground">
          {(file.size / 1024).toFixed(1)} KB · {file.language || "text"}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
        <button
          onClick={() => onOpen?.(file)}
          className="p-1.5 rounded hover:bg-muted/50 text-muted-foreground hover:text-primary"
          aria-label="عرض"
        >
          <Eye size={14} />
        </button>
        <button
          onClick={handleDownload}
          className="p-1.5 rounded hover:bg-muted/50 text-muted-foreground hover:text-primary"
          aria-label="تحميل"
        >
          <Download size={14} />
        </button>
      </div>
    </div>
  );
}
