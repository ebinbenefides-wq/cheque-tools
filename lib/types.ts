export type Role = "admin" | "operator" | "viewer";
export type ChequeStatus = "draft" | "printed" | "cancelled";

export interface User {
  id: number;
  name: string;
  email: string;
  password: string; // in production: bcrypt hash
  role: Role;
  status: "active" | "inactive";
}

export interface Bank {
  id: number;
  bankName: string;
  accountNo: string; // IBAN for UAE
  swift: string;
  branch: string;
  currentChequeNo: number;
  status: "active" | "inactive";
}

export interface FieldPosition {
  x: number;
  y: number;
}

export interface ChequeTemplate {
  id: number;
  bankAccountId: number;
  name: string;
  paperW: number;
  paperH: number;
  fieldPositions: {
    date_d1: FieldPosition; date_d2: FieldPosition;
    date_m1: FieldPosition; date_m2: FieldPosition;
    date_y1: FieldPosition; date_y2: FieldPosition;
    date_y3: FieldPosition; date_y4: FieldPosition;
    payee: FieldPosition;
    amount_words_l1: FieldPosition;
    amount_words_l2: FieldPosition;
    amount_fig: FieldPosition;
  };
}

export interface Cheque {
  id: number;
  chequeNo: number;
  bankAccountId: number;
  payee: string;
  amount: number;
  amountInWords: string;
  chequeDate: string; // YYYY-MM-DD
  narration: string;
  status: ChequeStatus;
  createdBy: number;
  createdAt: string; // ISO
  printedBy: number | null;
  printedAt: string | null;
  cancelledReason?: string;
}

export interface AuditLog {
  id: number;
  userId: number;
  action: string;
  entityType: string;
  entityId: number;
  timestamp: string;
  ip: string;
}
