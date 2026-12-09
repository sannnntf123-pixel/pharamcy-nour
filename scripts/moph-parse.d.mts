import type { Medicine } from "../src/lib/types";
export const MOPH_SEARCH_URL: string;
export const MOPH_HEADERS: Record<string, string>;
export function parseDrugRows(html: string): Medicine[];
export function lastPageNumber(html: string): number;
