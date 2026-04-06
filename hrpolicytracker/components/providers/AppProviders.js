"use client";

import ThemeRegistry from "@/components/providers/ThemeRegistry";

export default function AppProviders({ children }) {
  return <ThemeRegistry>{children}</ThemeRegistry>;
}