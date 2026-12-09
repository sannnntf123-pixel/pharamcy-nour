export const MEDICINES_FILE: string;
export function syncMoph(opts?: {
  maxPages?: number;
  onProgress?: (p: { page: number; total: number; count: number }) => void;
}): Promise<{ count: number; failedPages: number; syncedAt: string }>;
