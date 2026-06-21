export type InventoryStockStatus = "in" | "low" | "out";

export function getInventoryStockStatus(
  stock: number,
  lowStockThreshold: number
): InventoryStockStatus {
  if (stock === 0) return "out";
  if (stock <= lowStockThreshold) return "low";
  return "in";
}
