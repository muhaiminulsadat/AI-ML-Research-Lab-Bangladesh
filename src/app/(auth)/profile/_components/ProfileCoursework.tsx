import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getInitials, type ProfileEnrollment } from "@/lib/profile";

export default function ProfileCoursework({ enrollments }: { enrollments: ProfileEnrollment[] }) {
  return (
    <Card className="rounded-2xl">
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          Coursework
        </CardTitle>
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/courses">
            Browse
            <ArrowUpRight />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {enrollments.length === 0 ? (
          <p className="rounded-xl border border-dashed py-8 text-center text-sm text-muted-foreground">
            No courses yet
          </p>
        ) : (
          <ol className="-mx-2 space-y-1">
            {enrollments.map((item) => (
              <li key={item._id}>
                <Link
                  href={`/courses/${item.course._id}`}
                  className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted/60"
                >
                  <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-xs font-semibold text-muted-foreground">
                    {item.course.thumbnail ? (
                      <Image src={item.course.thumbnail} alt="" fill sizes="48px" className="object-cover" />
                    ) : (
                      getInitials(item.course.title)
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium">{item.course.title}</p>
                      {item.course.difficulty && (
                        <Badge variant="outline" className="hidden text-[10px] capitalize sm:inline-flex">
                          {item.course.difficulty}
                        </Badge>
                      )}
                    </div>
                    <Progress className="h-1" value={item.progress ?? 0} aria-label={`${item.course.title} progress`} />
                  </div>
                  <span className="flex w-12 shrink-0 items-center justify-end gap-1 text-xs font-medium tabular-nums text-muted-foreground">
                    {item.isCompleted ? <CircleCheck className="size-4 text-success" /> : `${item.progress ?? 0}%`}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
