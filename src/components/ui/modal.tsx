"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  hideClose?: boolean;
  ariaLabel?: string;
}

export function Modal({ open, onClose, children, className, hideClose = false, ariaLabel = "Diyalog" }: ModalProps) {
  const lastFocused = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open && document.activeElement instanceof HTMLElement) lastFocused.current = document.activeElement;
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !hideClose) onClose(); }}>
      <DialogContent
        className={className}
        aria-describedby={undefined}
        showCloseButton={!hideClose}
        onCloseAutoFocus={(event) => {
          if (lastFocused.current?.isConnected) {
            event.preventDefault();
            lastFocused.current.focus();
          }
        }}
      >
        <DialogTitle className="sr-only">{ariaLabel}</DialogTitle>
        <motion.div initial={{ opacity: 0, y: 12, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}>
          {children}
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
