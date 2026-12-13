"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNotification } from "@/app/context/NotificationContext";

interface LoginLinkModalProps {
  link: string | null;
  userLabel: string;
  onClose: () => void;
}

export function LoginLinkModal({ link, userLabel, onClose }: LoginLinkModalProps) {
  const { showNotification } = useNotification();

  const handleCopy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      showNotification("Login link copied");
    } catch {
      showNotification("Copy failed, select the link and copy it manually");
    }
  };

  return (
    <AnimatePresence>
      {link && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-polar-navy/70 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative my-auto w-full max-w-lg bg-polar-surface border border-polar-ink/25 rounded-sm p-6 sm:p-8 space-y-6 shadow-2xl text-polar-ink font-mono text-xs"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-polar-ink/25 pb-4">
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-black text-polar-ink uppercase tracking-tight font-sans">
                  LOGIN LINK
                </h2>
                <p className="text-xs text-polar-accent-text mt-0.5 truncate font-mono">
                  {userLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-polar-subtle hover:text-polar-ink p-1 cursor-pointer transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Link */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                ONE-TIME LOGIN LINK
              </label>
              <textarea
                readOnly
                value={link}
                rows={4}
                onFocus={(e) => e.currentTarget.select()}
                className="bg-polar-page text-polar-ink border border-polar-ink/25 text-[11px] p-3.5 rounded-sm w-full outline-none resize-none break-all select-all"
              />
            </div>

            {/* Warning */}
            <div className="p-4 rounded-sm bg-polar-page border border-polar-accent/40 text-polar-muted text-[11px] leading-relaxed">
              Anyone with this link can log in as this user. Share it privately, never in a group
              chat. It works once and expires after 1 hour. Creating or emailing a new link
              cancels this one.
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex items-center justify-end gap-3 border-t border-polar-ink/25">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-sm text-xs font-bold text-polar-subtle hover:text-polar-ink border border-polar-ink/25 hover:border-polar-ink/20 uppercase transition-colors cursor-pointer"
              >
                CLOSE
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="px-6 py-2.5 rounded-sm text-xs font-bold text-polar-on-accent bg-polar-accent hover:bg-polar-accent-hover uppercase transition-colors cursor-pointer shadow-md"
              >
                COPY LINK
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default LoginLinkModal;
