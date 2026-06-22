"use client";

type FilterPillProps = {
  label: string;
  onRemove: () => void;
};

export function FilterPill({ label, onRemove }: FilterPillProps) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-3xl border border-border bg-transparent px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
    >
      <span>{label}</span>
      <span aria-hidden="true" className="text-muted-foreground">
        &times;
      </span>
      <span className="sr-only">Remove {label} filter</span>
    </button>
  );
}
