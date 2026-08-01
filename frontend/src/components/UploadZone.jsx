import { useCallback, useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";

export default function UploadZone({ file, onFileSelect }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = useCallback(
    (fileList) => {
      const selected = fileList?.[0];
      if (!selected) return;
      if (selected.type !== "application/pdf") {
        alert("Please upload a PDF resume.");
        return;
      }
      onFileSelect(selected);
    },
    [onFileSelect]
  );

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  if (file) {
    return (
      <div className="card flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-50">
            <FileText className="h-5 w-5 text-primary-600" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink-900">{file.name}</p>
            <p className="text-xs text-ink-500">{(file.size / 1024).toFixed(0)} KB</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onFileSelect(null)}
          className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
          aria-label="Remove file"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-16 text-center transition-colors duration-150 ${
        isDragging ? "border-primary-400 bg-primary-50" : "border-ink-200 bg-ink-50/60"
      }`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-card">
        <UploadCloud className="h-5 w-5 text-primary-500" />
      </span>
      <p className="mt-4 text-sm font-medium text-ink-800">
        Drag and drop your resume here
      </p>
      <p className="mt-1 text-xs text-ink-500">PDF format, up to 10 MB</p>

      <button type="button" onClick={() => inputRef.current?.click()} className="btn-secondary mt-5">
        Browse Files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />
    </div>
  );
}
