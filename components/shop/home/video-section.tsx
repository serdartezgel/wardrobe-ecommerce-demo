import { PlayIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export function VideoSection() {
  return (
    <section>
      <Card>
        <CardContent className="grid gap-6 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium uppercase text-primary">
              Field notes
            </p>
            <h2 className="font-heading text-2xl font-bold text-foreground">
              Built for everyday movement
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              A placeholder editorial video block for campaign storytelling,
              product launches, or seasonal merchandising.
            </p>
          </div>
          <div className="flex aspect-video items-center justify-center rounded-3xl border border-border bg-muted">
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <span className="flex size-14 items-center justify-center rounded-full border border-border bg-background">
                <PlayIcon aria-hidden="true" />
              </span>
              <span className="text-sm font-medium">Video placeholder</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
