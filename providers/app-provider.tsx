"use client";

import type { ReactNode } from "react";
import QueryProvider from "./query-provider";
import ToastProvider from "./toast-provider";

interface AppProviderProps {
  children: ReactNode;
}

export default function AppProvider({ children }: AppProviderProps) {
  return (
    <ToastProvider>
      <QueryProvider>{children}</QueryProvider>
    </ToastProvider>
  );
}
