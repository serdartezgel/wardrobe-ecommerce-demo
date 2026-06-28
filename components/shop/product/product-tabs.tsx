import { ReviewForm } from "@/components/shop/product/review-form";
import { ReviewList } from "@/components/shop/product/review-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  CustomerProductState,
  PublicProductDetail,
} from "@/lib/db/queries/product.queries";
import type { PublicReview } from "@/lib/db/queries/review.queries";

type ProductTabsProps = {
  product: PublicProductDetail;
  reviews: PublicReview[];
  customerState: CustomerProductState;
  userRole?: string;
};

export function ProductTabs({
  product,
  reviews,
  customerState,
  userRole,
}: ProductTabsProps) {
  const selectedVariant = product.variants[0] ?? null;

  return (
    <Tabs defaultValue="description" className="gap-5">
      <TabsList variant="line" className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="description">Description</TabsTrigger>
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="reviews">Reviews</TabsTrigger>
      </TabsList>
      <TabsContent value="description" className="text-sm leading-6">
        <p className="max-w-3xl text-muted-foreground">{product.description}</p>
      </TabsContent>
      <TabsContent value="details">
        <dl className="grid max-w-3xl gap-3 text-sm sm:grid-cols-2">
          <DetailItem label="Brand" value={product.brandName} />
          <DetailItem label="Category" value={product.categoryName} />
          <DetailItem
            label="SKU"
            value={selectedVariant?.sku ?? "Unavailable"}
          />
          <DetailItem
            label="Product details"
            value={product.details ?? "No additional details."}
          />
        </dl>
      </TabsContent>
      <TabsContent value="reviews" className="flex flex-col gap-6">
        <ReviewForm
          productId={product.id}
          existingReview={customerState.review}
          userRole={userRole}
        />
        <ReviewList reviews={reviews} />
      </TabsContent>
    </Tabs>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-3xl border border-border p-4">
      <dt className="text-xs font-medium uppercase text-muted-foreground">
        {label}
      </dt>
      <dd className="text-foreground">{value}</dd>
    </div>
  );
}
