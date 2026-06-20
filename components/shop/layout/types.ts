export type ShopCategory = {
  id: string;
  name: string;
  slug: string;
  level: number;
  children: ShopCategory[];
};

export type ShopUser = {
  name: string;
  email: string;
  image: string | null | undefined;
  role: string;
} | null;

export type ShopBranding = {
  name: string;
  logoUrl: string | null;
};
