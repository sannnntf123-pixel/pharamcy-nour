export type Medicine = {
  id: number;
  atc: string;
  name: string;
  /** B = brand, G = generic */
  bg: string;
  ingredients: string;
  dosage: string;
  form: string;
  /** Public price in Lebanese pounds, as published by MOPH */
  price: number | null;
};

export type InvoiceLine = {
  key: string;
  qty: number;
  designation: string;
  unitPrice: number;
  medicineId?: number;
};

export type Invoice = {
  number: string;
  date: string; // yyyy-mm-dd
  dueFrom: string;
  lines: InvoiceLine[];
};
