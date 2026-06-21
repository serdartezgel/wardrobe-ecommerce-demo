import { Badge } from "@/components/ui/badge";

interface CategoryLevelBadgeProps {
  level: number;
}

export function CategoryLevelBadge({ level }: CategoryLevelBadgeProps) {
  return (
    <Badge variant="outline" className="text-muted-foreground">
      Level {level}
    </Badge>
  );
}
