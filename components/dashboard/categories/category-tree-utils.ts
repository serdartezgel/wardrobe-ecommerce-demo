import type { CategoryTreeItem } from "@/lib/db/queries/category.queries";

export type Role = "admin" | "staff";

export type DragState = {
  id: string;
  parentId: string | null;
} | null;

export function getDefaultOpenIds(categories: CategoryTreeItem[]): Set<string> {
  const ids = new Set<string>();

  function walk(items: CategoryTreeItem[]) {
    items.forEach((item) => {
      if (item.level <= 2) ids.add(item.id);
      walk(item.children);
    });
  }

  walk(categories);
  return ids;
}

export function flattenTree(
  categories: CategoryTreeItem[]
): CategoryTreeItem[] {
  return categories.flatMap((category) => [
    category,
    ...flattenTree(category.children),
  ]);
}

export function getDescendantIds(category: CategoryTreeItem): Set<string> {
  return new Set(flattenTree(category.children).map((item) => item.id));
}

function categoryMatches(category: CategoryTreeItem, query: string): boolean {
  const normalized = query.trim().toLowerCase();

  if (!normalized) return true;

  return (
    category.name.toLowerCase().includes(normalized) ||
    category.slug.toLowerCase().includes(normalized) ||
    category.parentName?.toLowerCase().includes(normalized) ||
    category.children.some((child) => categoryMatches(child, normalized))
  );
}

export function filterTree(
  categories: CategoryTreeItem[],
  query: string
): CategoryTreeItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return categories;

  return categories
    .filter((category) => categoryMatches(category, normalized))
    .map((category) => ({
      ...category,
      children: filterTree(category.children, normalized),
    }));
}

export function getSiblingIds(
  categories: CategoryTreeItem[],
  parentId: string | null
): string[] {
  if (!parentId) return categories.map((category) => category.id);

  const parent = flattenTree(categories).find(
    (category) => category.id === parentId
  );

  return parent?.children.map((category) => category.id) ?? [];
}

export function reorderTree(
  categories: CategoryTreeItem[],
  draggedId: string,
  targetId: string,
  parentId: string | null
): CategoryTreeItem[] {
  function reorderSiblings(items: CategoryTreeItem[]): CategoryTreeItem[] {
    const nextItems = [...items];
    const fromIndex = nextItems.findIndex((item) => item.id === draggedId);
    const toIndex = nextItems.findIndex((item) => item.id === targetId);

    if (fromIndex < 0 || toIndex < 0) return items;

    const [moved] = nextItems.splice(fromIndex, 1);
    nextItems.splice(toIndex, 0, moved);

    return nextItems.map((item, displayOrder) => ({
      ...item,
      displayOrder,
    }));
  }

  if (!parentId) return reorderSiblings(categories);

  return categories.map((category) => {
    if (category.id === parentId) {
      return {
        ...category,
        children: reorderSiblings(category.children),
      };
    }

    return {
      ...category,
      children: reorderTree(category.children, draggedId, targetId, parentId),
    };
  });
}

export function getLeafSlug(category: CategoryTreeItem): string {
  if (!category.parentId || !category.parentName) return category.slug;

  const parentSlug = category.slug
    .split("-")
    .slice(0, Math.max(0, category.level - 1))
    .join("-");

  return category.slug.startsWith(`${parentSlug}-`)
    ? category.slug.slice(parentSlug.length + 1)
    : category.slug;
}
