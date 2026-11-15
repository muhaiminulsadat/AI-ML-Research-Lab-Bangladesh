import { GraduationCap, ShieldCheck, Sparkles, Users, type LucideIcon } from "lucide-react";

export type RoleMeta = {
  icon: LucideIcon;
  label: string;
  badge: string;
};

export const roleConfig: Record<string, RoleMeta> = {
  member: { icon: GraduationCap, label: "Member", badge: "bg-info/10 text-info border-info/20" },
  advisor: { icon: Users, label: "Advisor", badge: "bg-success/10 text-success border-success/20" },
  core_panel: { icon: Sparkles, label: "Core Panel", badge: "bg-primary/10 text-primary border-primary/20" },
  admin: { icon: ShieldCheck, label: "Admin", badge: "bg-destructive/10 text-destructive border-destructive/20" },
};

export function getRoleMeta(role?: string | null): RoleMeta {
  return roleConfig[role ?? ""] ?? roleConfig.member;
}
