import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileSpreadsheet,
  Loader2,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { api } from '../services/api';

/**
 * EmptyStateDropZone (Private Wealth Aesthetic)
 * Clean editorial centerpiece for uploading CSV bank/UPI statements inside the Analytics view.
 */
export default function EmptyStateDropZone({
  onOpenUpload,
  onUploadSuccess,
  currentUser,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = useRef(null);

  const processDroppedFiles = async (filesList) => {
    const files = Array.from(filesList || []);
    const validCsvs = files.filter((f) => f.name.toLowerCase().endsWith('.csv'));

    if (!validCsvs.length) {
      setUploadError('Please drop valid .csv bank or UPI statement files.');
      return;
    }

    setUploadError(null);
    setIsProcessing(true);

    try {
      const summary = await api.uploadCSV(validCsvs, currentUser);
      if (onUploadSuccess) {
        await onUploadSuccess(summary);
      }
    } catch (err) {
      console.error('Direct drag & drop ingestion error:', err);
      setUploadError(err.message || 'Failed to ingest statement. Please try again.');
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      await processDroppedFiles(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = async (e) => {
    if (e.target?.files?.length) {
      await processDroppedFiles(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <div className="relative w-full my-4 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="wealth-card w-full max-w-3xl p-6 sm:p-10 md:p-12"
      >
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => {
            if (!isProcessing) {
              if (onOpenUpload) onOpenUpload();
              else fileInputRef.current?.click();
            }
          }}
          className={`w-full rounded-xl p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-6 border border-dashed transition-all duration-200 cursor-pointer ${
            isDragging
              ? 'border-[#9E7B3B] dark:border-[#C9A86A] bg-[#9E7B3B]/[0.06] dark:bg-[#C9A86A]/[0.06]'
              : 'border-[#16181D]/[0.16] dark:border-white/[0.14] hover:border-[#9E7B3B] dark:hover:border-[#C9A86A] bg-[#F8F7F4]/60 dark:bg-[#0A0B0D]/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".csv"
            onChange={handleFileInputChange}
            className="hidden"
          />

          <div className="w-16 h-16 rounded-full bg-white dark:bg-[#121418] border border-[#16181D]/[0.1] dark:border-white/[0.1] flex items-center justify-center">
            {isProcessing ? (
              <Loader2 className="w-7 h-7 text-[#9E7B3B] dark:text-[#C9A86A] animate-spin" strokeWidth={1.5} />
            ) : (
              <UploadCloud className="w-7 h-7 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
            )}
          </div>

          <div className="max-w-lg space-y-2">
            <h3 className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF]">
              No Statement Ingested Yet
            </h3>
            <p className="text-sm font-medium text-[#64676E] dark:text-[#8E929B]">
              Please Ingest a CSV to view analytics
            </p>
            <p className="text-xs text-[#64676E]/80 dark:text-[#8E929B]/80">
              Drag and drop bank or UPI statements directly here, or select files from your workstation.
            </p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              disabled={isProcessing}
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenUpload) onOpenUpload();
                else fileInputRef.current?.click();
              }}
              className="px-6 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors flex items-center gap-2 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>Parsing Statements...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" strokeWidth={1.5} />
                  <span>Ingest Statement CSV</span>
                </>
              )}
            </button>
          </div>

          <AnimatePresence>
            {uploadError && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="text-xs text-[#B84A52] dark:text-[#D1666E] bg-[#B84A52]/10 border border-[#B84A52]/25 px-4 py-2 rounded-lg"
              >
                {uploadError}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-4 border-t border-[#16181D]/[0.08] dark:border-white/[0.08] w-full flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#64676E] dark:text-[#8E929B]">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#121418] border border-[#16181D]/[0.08] dark:border-white/[0.08]">
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
              <span>Standard .CSV</span>
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#121418] border border-[#16181D]/[0.08] dark:border-white/[0.08]">
              <Layers className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
              <span>Multi-File Merge</span>
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#121418] border border-[#16181D]/[0.08] dark:border-white/[0.08]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2E8B67] dark:text-[#3FA77E]" strokeWidth={1.5} />
              <span>Client-Side Private</span>
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
