"use client";

import { usePathname } from "next/navigation";

/** See `useCurrentPath` in `framework.tsx`. */
export function useCurrentPath(): string {
  return usePathname();
}
