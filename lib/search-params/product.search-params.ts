import {
  createSearchParamsCache,
  createSerializer,
  parseAsInteger,
  parseAsString,
} from "nuqs/server";

export const productSearchParamsParsers = {
  q: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(24),
  sort: parseAsString.withDefault("createdAt"),
  order: parseAsString.withDefault("desc"),
  brand: parseAsString,
  size: parseAsString,
  color: parseAsString,
  minPrice: parseAsInteger,
  maxPrice: parseAsInteger,
};

export const productSearchParamsCache = createSearchParamsCache(
  productSearchParamsParsers
);

export const productSearchParamsSerializer = createSerializer(
  productSearchParamsParsers
);

export type ProductSearchParams = ReturnType<
  typeof productSearchParamsCache.parse
> extends Promise<infer Parsed>
  ? Parsed
  : ReturnType<typeof productSearchParamsCache.parse>;
