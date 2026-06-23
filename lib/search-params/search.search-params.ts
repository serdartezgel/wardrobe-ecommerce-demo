import {
  createSearchParamsCache,
  createSerializer,
} from "nuqs/server";

import { productSearchParamsParsers } from "@/lib/search-params/product.search-params";

export const searchSearchParamsParsers = productSearchParamsParsers;

export const searchSearchParamsCache = createSearchParamsCache(
  searchSearchParamsParsers
);

export const searchSearchParamsSerializer = createSerializer(
  searchSearchParamsParsers
);

export type SearchSearchParams = ReturnType<
  typeof searchSearchParamsCache.parse
> extends Promise<infer Parsed>
  ? Parsed
  : ReturnType<typeof searchSearchParamsCache.parse>;
