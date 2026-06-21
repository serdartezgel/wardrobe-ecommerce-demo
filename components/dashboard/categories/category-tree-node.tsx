"use client";

import Image from "next/image";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  GripVerticalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";

import type { CategoryTreeItem } from "@/lib/db/queries/category.queries";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CategoryLevelBadge } from "@/components/dashboard/categories/category-level-badge";
import type { DragState, Role } from "@/components/dashboard/categories/category-tree-utils";

interface CategoryTreeNodeProps {
  item: CategoryTreeItem;
  depth: number;
  role: Role;
  searchQuery: string;
  openIds: Set<string>;
  dragState: DragState;
  onToggle: (id: string) => void;
  onEdit: (category: CategoryTreeItem) => void;
  onDelete: (category: CategoryTreeItem) => void;
  onDragStart: (state: Exclude<DragState, null>) => void;
  onDragEnd: () => void;
  onDrop: (target: CategoryTreeItem) => void;
}

export function CategoryTreeNode({
  item,
  depth,
  role,
  searchQuery,
  openIds,
  dragState,
  onToggle,
  onEdit,
  onDelete,
  onDragStart,
  onDragEnd,
  onDrop,
}: CategoryTreeNodeProps) {
  const hasChildren = item.children.length > 0;
  const isOpen = searchQuery.trim() ? true : openIds.has(item.id);
  const isDragging = dragState?.id === item.id;

  return (
    <div className="relative flex flex-col gap-2">
      {depth > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-8 -left-6 w-6 border-t border-border"
        />
      )}
      <div
        draggable
        onDragStart={() => onDragStart({ id: item.id, parentId: item.parentId })}
        onDragEnd={onDragEnd}
        onDragOver={(event) => {
          if (dragState?.parentId === item.parentId) event.preventDefault();
        }}
        onDrop={(event) => {
          event.preventDefault();
          onDrop(item);
        }}
        className={cn(
          "flex min-h-16 items-center gap-3 rounded-3xl border border-border bg-card p-3 transition-colors hover:bg-muted/50",
          isDragging && "opacity-50",
          dragState?.parentId === item.parentId &&
            dragState.id !== item.id &&
            "border-primary/50"
        )}
      >
        <button
          type="button"
          className="cursor-grab text-muted-foreground active:cursor-grabbing"
          aria-label={`Drag ${item.name}`}
        >
          <GripVerticalIcon className="size-4" aria-hidden="true" />
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="cursor-pointer"
          disabled={!hasChildren}
          onClick={() => onToggle(item.id)}
          aria-label={isOpen ? "Collapse category" : "Expand category"}
        >
          {hasChildren && isOpen ? <ChevronDownIcon /> : <ChevronRightIcon />}
        </Button>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-medium">{item.name}</p>
            <CategoryLevelBadge level={item.level} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="truncate">/{item.slug}</span>
            <span>{item.productCount} products</span>
            <span>{item.childrenCount} children</span>
            <span>{item.parentName ?? "Root category"}</span>
          </div>
        </div>
        {item.imageUrl && (
          <Image
            src={item.imageUrl}
            alt=""
            width={40}
            height={40}
            unoptimized
            className="hidden size-10 rounded-2xl object-cover sm:block"
          />
        )}
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="cursor-pointer"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.name}`}
          >
            <PencilIcon />
          </Button>
          {role === "admin" && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="cursor-pointer text-destructive"
              onClick={() => onDelete(item)}
              aria-label={`Delete ${item.name}`}
            >
              <Trash2Icon />
            </Button>
          )}
        </div>
      </div>
      {hasChildren && isOpen && (
        <div className="ml-6 flex flex-col gap-2 border-l border-border pl-6">
          {item.children.map((child) => (
            <CategoryTreeNode
              key={child.id}
              item={child}
              depth={depth + 1}
              role={role}
              searchQuery={searchQuery}
              openIds={openIds}
              dragState={dragState}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onDrop={onDrop}
            />
          ))}
        </div>
      )}
    </div>
  );
}
