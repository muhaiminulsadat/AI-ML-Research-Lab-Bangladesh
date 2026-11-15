import {
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";

export interface JoinStep {
  id: number;
  label: string;
  title: string;
  icon: LucideIcon;
}

export const JOIN_STEPS: readonly JoinStep[] = [
  { id: 1, label: "Academic", title: "Academic details", icon: GraduationCap },
  { id: 2, label: "Track", title: "Track & commitment", icon: Compass },
  { id: 3, label: "Profile", title: "Profile & motivation", icon: FileText },
  { id: 4, label: "Review", title: "Review & submit", icon: ClipboardCheck },
];
