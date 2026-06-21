"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";
import { PlusIcon, SearchIcon } from "lucide-react";
import { toast } from "sonner";

import { reorderCategories } from "@/lib/db/actions/category.action";
import type {
  CategoryParentOption,
  CategoryTreeItem,
} from "@/lib/db/queries/category.queries";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CategoryFormDialog } from "@/components/dashboard/categories/category-form-dialog";
import type { CategoryDialogMode } from "@/components/dashboard/categories/category-form-dialog";
import { CategoryTreeNode } from "@/components/dashboard/categories/category-tree-node";
import {
  filterTree,
  getDefaultOpenIds,
  getSiblingIds,
  reorderTree,
  type DragState,
  type Role,
} from "@/components/dashboard/categories/category-tree-utils";
import { DeleteCategoryDialog } from "@/components/dashboard/categories/delete-category-dialog";

interface CategoriesManagerProps {
  categories: CategoryTreeItem[];
  parentOptions: CategoryParentOption[];
  role: Role;
}

export function CategoriesManager({
  categories,
  parentOptions,
  role,
}: CategoriesManagerProps) {
  const router = useRouter();
  const [tree, setTree] = useState(categories);
  const [searchQuery, setSearchQuery] = useState("");
  const [openIds, setOpenIds] = useState(() => getDefaultOpenIds(categories));
  const [dialogMode, setDialogMode] = useState<CategoryDialogMode>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryTreeItem | null>(
    null
  );
  const [dragState, setDragState] = useState<DragState>(null);
  const [isReordering, startReorderTransition] = useTransition();

  const visibleTree = useMemo(
    () => filterTree(tree, searchQuery),
    [tree, searchQuery]
  );

  function handleToggle(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  function handleDrop(target: CategoryTreeItem) {
    if (!dragState || dragState.id === target.id) return;

    if (dragState.parentId !== target.parentId) {
      toast.error("Categories can only be reordered within the same parent.");
      return;
    }

    const previousTree = tree;
    const nextTree = reorderTree(tree, dragState.id, target.id, target.parentId);
    const categoryIds = getSiblingIds(nextTree, target.parentId);

    setTree(nextTree);
    startReorderTransition(async () => {
      const result = await reorderCategories({
        parentId: target.parentId,
        categoryIds,
      });

      if (result.success) {
        toast.success("Category order updated.");
        router.refresh();
      } else {
        setTree(previousTree);
        toast.error(result.error.message);
      }
    });
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">
            Drag categories by the handle to reorder siblings. Use edit to
            change hierarchy.
          </p>
          {isReordering && (
            <p className="text-xs text-muted-foreground">Saving order...</p>
          )}
        </div>
        <Button
          type="button"
          className="w-full cursor-pointer lg:w-auto"
          onClick={() => setDialogMode({ type: "create" })}
        >
          <PlusIcon data-icon="inline-start" />
          Add Category
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-96">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search categories..."
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={() => setOpenIds(getDefaultOpenIds(tree))}
          >
            Open Levels 1-2
          </Button>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer"
            onClick={() => setOpenIds(new Set())}
          >
            Collapse All
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Tree</CardTitle>
          <CardDescription>
            Level 1 and Level 2 branches are open by default.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {visibleTree.length > 0 ? (
            <div className="flex flex-col gap-2">
              {visibleTree.map((category) => (
                <CategoryTreeNode
                  key={category.id}
                  item={category}
                  depth={0}
                  role={role}
                  searchQuery={searchQuery}
                  openIds={openIds}
                  dragState={dragState}
                  onToggle={handleToggle}
                  onEdit={(item) =>
                    setDialogMode({ type: "edit", category: item })
                  }
                  onDelete={setDeleteTarget}
                  onDragStart={setDragState}
                  onDragEnd={() => setDragState(null)}
                  onDrop={handleDrop}
                />
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No categories found.
            </p>
          )}
        </CardContent>
      </Card>

      <CategoryFormDialog
        mode={dialogMode}
        parentOptions={parentOptions}
        onOpenChange={(open) => {
          if (!open) setDialogMode(null);
        }}
      />
      <DeleteCategoryDialog
        target={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      />
    </section>
  );
}
