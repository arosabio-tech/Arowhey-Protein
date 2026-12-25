"use client";

import { AlertCircle, CheckCircle2, Info, Loader2 } from "lucide-react";
import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      closeButton
      visibleToasts={3}
      icons={{
        success: <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />,
        error: <AlertCircle className="h-4 w-4 text-error" aria-hidden="true" />,
        info: <Info className="h-4 w-4 text-navy" aria-hidden="true" />,
        loading: <Loader2 className="h-4 w-4 animate-spin text-navy" aria-hidden="true" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border border-border-subtle bg-surface text-ink shadow-card font-sans text-sm px-4 py-3",
          title: "font-medium text-ink",
          description: "text-xs text-ink-secondary",
          success: "border-success-border bg-success-bg text-ink",
          error: "border-error-border bg-error-bg text-ink",
          loading: "border-primary bg-light text-ink",
          closeButton:
            "border-border-subtle bg-surface text-ink-secondary hover:text-ink",
        },
      }}
    />
  );
}
