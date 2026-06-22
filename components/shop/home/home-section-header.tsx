import Link from "next/link";

type HomeSectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  actionLabel?: string;
};

export function HomeSectionHeader({
  eyebrow,
  title,
  description,
  href,
  actionLabel,
}: HomeSectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex max-w-2xl flex-col gap-2">
        {eyebrow && (
          <p className="text-xs font-medium uppercase text-primary">{eyebrow}</p>
        )}
        <h2 className="font-heading text-2xl font-bold text-foreground">
          {title}
        </h2>
        {description && (
          <p className="text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {href && actionLabel && (
        <Link
          href={href}
          className="text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
