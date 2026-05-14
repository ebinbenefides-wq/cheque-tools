import type { Role } from "./types";

export type Permission =
  | "create_cheque"
  | "edit_cheque"
  | "cancel_cheque"
  | "view_history"
  | "manage_banks"
  | "manage_users"
  | "view_audit";

const matrix: Record<Permission, Role[]> = {
  create_cheque: ["admin", "operator"],
  edit_cheque:   ["admin", "operator"],
  cancel_cheque: ["admin"],
  view_history:  ["admin", "operator", "viewer"],
  manage_banks:  ["admin"],
  manage_users:  ["admin"],
  view_audit:    ["admin"],
};

export function can(role: Role | undefined, perm: Permission): boolean {
  if (!role) return false;
  return matrix[perm].includes(role);
}
