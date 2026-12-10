import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Trash2,
  Plus,
  Layers,
} from 'lucide-react';
import { api } from '../services/api';

function DropZoneBase({ isOpen, onClose, onUploadSuccess, currentUser }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const appendFiles = (incomingFiles) => {
    const validCsvs = incomingFiles.filter((f) => f.name.toLowerCase().endsWith('.csv'));
    if (!validCsvs.length) {
      setError('Please select valid .csv bank/UPI statement files.');
      return;
    }

    setError(null);
    setResult(null);

    setSelectedFiles((prev) => {
      const existingNames = new Set(prev.map((p) => p.name));
      const filteredIncoming = validCsvs.filter((f) => !existingNames.has(f.name));
      return [...prev, ...filteredIncoming];
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      appendFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length) {
      appendFiles(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  const removeFile = (indexToRemove) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setResult(null);
    setError(null);
  };

  const clearAllFiles = () => {
    setSelectedFiles([]);
    setResult(null);
    setError(null);
  };

  const handleUpload = async () => {
    if (!selectedFiles.length) return;
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      const summary = await api.uploadCSV(selectedFiles, currentUser);
      setResult(summary);
      setSelectedFiles([]);

      if (onUploadSuccess) {
        await onUploadSuccess(summary);
      }
      if (onClose) {
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to ingest statement CSV batch.');
    } finally {
      setUploading(false);
    }
  };

  const totalBytes = selectedFiles.reduce((acc, f) => acc + (f.size || 0), 0);
  const totalSizeKb = (totalBytes / 1024).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl p-7 obsidian-card relative overflow-hidden"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10 border border-[#9E7B3B]/25 dark:border-[#C9A86A]/25 text-[#9E7B3B] dark:text-[#C9A86A]">
              <Layers className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-editorial text-lg font-semibold text-[#16181D] dark:text-[#F4F3EF] tracking-tight">
                Batch Statement Ingestion
              </h3>
              <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-0.5">
                Upload multiple CSV statements for automatic cross-file deduplication and vendor aggregation.
              </p>
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          multiple
          onChange={handleFileInputChange}
          className="hidden"
        />

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-[#9E7B3B] dark:border-[#C9A86A] bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/10'
              : selectedFiles.length > 0
              ? 'border-[#2E8B67]/50 bg-[#2E8B67]/5'
              : 'border-[#16181D]/[0.16] dark:border-white/[0.14] hover:border-[#9E7B3B] dark:hover:border-[#C9A86A] bg-[#F8F7F4] dark:bg-[#0A0B0D]'
          }`}
        >
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-white dark:bg-[#121418] border border-[#16181D]/[0.08] dark:border-white/[0.08] flex items-center justify-center">
              {selectedFiles.length > 0 ? (
                <Layers className="w-5 h-5 text-[#2E8B67] dark:text-[#3FA77E]" strokeWidth={1.5} />
              ) : (
                <UploadCloud className="w-5 h-5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
              )}
            </div>

            {selectedFiles.length > 0 ? (
              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#2E8B67]/10 text-[#2E8B67] dark:text-[#3FA77E] border border-[#2E8B67]/25">
                    {selectedFiles.length} {selectedFiles.length === 1 ? 'File Selected' : 'Files Selected'}
                  </span>
                  <span className="text-xs text-[#64676E] dark:text-[#8E929B] font-mono tabular-nums">({totalSizeKb} KB)</span>
                </div>
                <p className="text-[11px] text-[#64676E] dark:text-[#8E929B]">
                  Click or drop additional files to append
                </p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-medium text-[#16181D] dark:text-[#F4F3EF]">
                  Drop CSV files here, or <span className="text-[#9E7B3B] dark:text-[#C9A86A] underline">browse</span>
                </p>
                <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-1">
                  Supports multi-file batch upload (UPI, HDFC, SBI, ICICI, Paytm formats)
                </p>
              </div>
            )}
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B]">
                Batch Queue ({selectedFiles.length})
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[#9E7B3B] dark:text-[#C9A86A] text-[11px] font-medium flex items-center gap-1 cursor-pointer hover:underline"
                >
                  <Plus className="w-3 h-3" strokeWidth={1.5} />
                  <span>Add File</span>
                </button>
                <button
                  type="button"
                  onClick={clearAllFiles}
                  className="text-[#B84A52] dark:text-[#D1666E] text-[11px] font-medium flex items-center gap-1 cursor-pointer hover:underline"
                >
                  <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
              {selectedFiles.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-[#2E8B67] dark:text-[#3FA77E] shrink-0" strokeWidth={1.5} />
                    <span className="font-medium text-[#16181D] dark:text-[#F4F3EF] truncate">{f.name}</span>
                    <span className="text-[10px] text-[#64676E] dark:text-[#8E929B] font-mono tabular-nums shrink-0">
                      {(f.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(idx);
                    }}
                    className="p-1 rounded-md text-[#64676E] dark:text-[#8E929B] hover:text-[#B84A52] dark:hover:text-[#D1666E] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 p-3 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/25 text-[#B84A52] dark:text-[#D1666E] text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </motion.div>
          )}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 p-4 rounded-lg bg-[#2E8B67]/10 border border-[#2E8B67]/25 text-[#2E8B67] dark:text-[#3FA77E] text-xs"
            >
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                <span>Ingestion Complete ({result.total_processed ?? result.inserted_count ?? 0} entries)</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFiles.length || uploading}
            className="px-5 py-2 text-xs font-semibold rounded-lg text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors flex items-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                <span>Normalizing...</span>
              </>
            ) : (
              <span>
                Start Ingestion &amp; Analysis {selectedFiles.length > 1 ? `(${selectedFiles.length})` : ''}
              </span>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export const DropZone = React.memo(DropZoneBase);
export default DropZone;
