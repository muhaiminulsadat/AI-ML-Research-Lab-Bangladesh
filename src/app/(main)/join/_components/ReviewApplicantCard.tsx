import { Badge } from "@/components/ui/badge";

interface ReviewApplicantCardProps {
  name: string;
  email: string;
  institution: string;
  department: string;
  tags: string[];
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function ReviewApplicantCard({ name, email, institution, department, tags }: ReviewApplicantCardProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-primary/30 bg-primary/[0.06] p-5">
      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-primary" />
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold tracking-tight text-primary-foreground"
        >
          {getInitials(name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold tracking-tight text-foreground">{name}</p>
          <p className="truncate text-sm text-muted-foreground">{email}</p>
        </div>
      </div>
      <p className="mt-4 text-sm font-medium text-foreground">
        {institution}
        {department && <span className="text-muted-foreground"> · {department}</span>}
      </p>
      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs font-medium">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
