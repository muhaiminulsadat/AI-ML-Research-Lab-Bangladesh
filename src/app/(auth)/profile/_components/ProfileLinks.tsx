import Link from "next/link";
import { ArrowUpRight, BookOpen, Briefcase, GitBranch, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProfileUser } from "@/lib/profile";

type LinkItem = { href?: string; label: string; icon: LucideIcon };
type ResolvedLink = LinkItem & { href: string };

export default function ProfileLinks({ links }: { links: ProfileUser["socialLinks"] }) {
  const all: LinkItem[] = [
    { href: links.github, label: "GitHub", icon: GitBranch },
    { href: links.linkedin, label: "LinkedIn", icon: Briefcase },
    { href: links.googleScholar, label: "Google Scholar", icon: BookOpen },
  ];
  const items = all.filter((item): item is ResolvedLink => Boolean(item.href));

  if (!items.length) return null;

  return (
    <Card className="rounded-2xl" size="sm">
      <CardHeader>
        <CardTitle className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Links</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group -mx-2 flex items-center gap-3 rounded-lg p-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <span className="flex size-8 items-center justify-center rounded-lg border bg-muted">
              <item.icon className="size-4" />
            </span>
            {item.label}
            <ArrowUpRight className="ml-auto size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
