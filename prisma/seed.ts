import { faker } from "@faker-js/faker";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";

import {
  DiscountType,
  OrderStatus,
  PrismaClient,
  PromotionType,
  ReviewStatus,
} from "@/generated/prisma/client";

config({ path: ".env.local" });
config();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

type ShippingTier = {
  name: string;
  feeCents: number;
  freeOverCents?: number;
};

type CategorySeed = {
  name: string;
  children: Array<{
    name: string;
    children: string[];
  }>;
};

type BrandSeedRow = {
  id: string;
};

type CategorySeedRow = {
  id: string;
  name: string;
  slug: string;
  level: number;
};

type CollectionSeedRow = {
  id: string;
};

type UserSeedRow = {
  id: string;
  name: string;
  role: string;
};

type AddressSeedRow = {
  userId: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type ProductSeedRow = {
  id: string;
  name: string;
};

type VariantSeedRow = {
  id: string;
  size: string;
  color: string;
  priceCents: number;
};

type OrderSeedRow = {
  id: string;
  shippingCents: number;
};

const PASSWORD = "Password123!";
const PRODUCT_COUNT = 80;
const PLACEHOLDER_IMAGE_BASE = "https://placehold.co/900x1200/png";

const categorySeeds: CategorySeed[] = [
  {
    name: "Men",
    children: [
      { name: "Tops", children: ["Shirts", "Hoodies", "Polos"] },
      { name: "Bottoms", children: ["Jeans", "Shorts", "Joggers"] },
      { name: "Shoes", children: ["Sneakers", "Training Shoes"] },
    ],
  },
  {
    name: "Women",
    children: [
      { name: "Tops", children: ["Blouses", "Tanks", "Sweaters"] },
      { name: "Bottoms", children: ["Leggings", "Skirts", "Trousers"] },
      { name: "Shoes", children: ["Running Shoes", "Sandals"] },
    ],
  },
  {
    name: "Kids",
    children: [
      { name: "Boys", children: ["T-Shirts", "Outerwear"] },
      { name: "Girls", children: ["Dresses", "Activewear"] },
      { name: "School", children: ["Uniforms", "Backpacks"] },
    ],
  },
  {
    name: "Sports",
    children: [
      { name: "Running", children: ["Road Running", "Trail Running"] },
      { name: "Training", children: ["Gym Clothes", "Compression"] },
      { name: "Outdoor", children: ["Hiking", "Rainwear", "Thermals"] },
    ],
  },
  {
    name: "Accessories",
    children: [
      { name: "Bags", children: ["Gym Bags", "Totes"] },
      { name: "Headwear", children: ["Caps", "Beanies"] },
      { name: "Essentials", children: ["Socks", "Belts", "Gloves"] },
    ],
  },
];

function slugify(value: string): string {
  return faker.helpers.slugify(value).toLowerCase();
}

function imageUrl(label: string, index: number): string {
  const text = encodeURIComponent(label.slice(0, 28));
  return `${PLACEHOLDER_IMAGE_BASE}?text=${text}+${index}`;
}

function cents(min: number, max: number): number {
  return faker.number.int({ min, max }) * 100;
}

function pickMany<T>(items: T[], count: number): T[] {
  return faker.helpers.arrayElements(items, Math.min(count, items.length));
}

function selectedRows<T>(rows: unknown): T {
  // Prisma v7's generated TS client can lose selected row inference in this seed runtime.
  return rows as T;
}

async function resetDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.promotionCategory.deleteMany(),
    prisma.promotionBrand.deleteMany(),
    prisma.promotionProduct.deleteMany(),
    prisma.promotionCollection.deleteMany(),
    prisma.collectionCoupon.deleteMany(),
    prisma.coupon.deleteMany(),
    prisma.promotion.deleteMany(),
    prisma.cartItem.deleteMany(),
    prisma.cart.deleteMany(),
    prisma.wishlistItem.deleteMany(),
    prisma.wishlist.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.review.deleteMany(),
    prisma.collectionProduct.deleteMany(),
    prisma.productImage.deleteMany(),
    prisma.productVariant.deleteMany(),
    prisma.product.deleteMany(),
    prisma.collection.deleteMany(),
    prisma.brand.deleteMany(),
    prisma.category.deleteMany(),
    prisma.address.deleteMany(),
    prisma.session.deleteMany(),
    prisma.account.deleteMany(),
    prisma.verification.deleteMany(),
    prisma.storeSettings.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

async function seedStoreSettings(): Promise<void> {
  const tiers: ShippingTier[] = [
    { name: "Standard", feeCents: 599, freeOverCents: 7500 },
    { name: "Express", feeCents: 1499 },
  ];

  await prisma.storeSettings.create({
    data: {
      name: "Wardrobe",
      contactEmail: "support@wardrobe.test",
      taxRateBps: 800,
      shippingTiersJson: JSON.stringify(tiers),
    },
  });
}

async function seedBrands(): Promise<BrandSeedRow[]> {
  const names = [
    "Apex Trail",
    "Northline",
    "Forma",
    "Stride Works",
    "Urban Loom",
    "Kinetic",
    "Cedar & Co",
    "Peak Theory",
    "Everyday Atelier",
    "Motion Lab",
  ];

  const data = names.map((name) => ({
      name,
      slug: slugify(name),
      logoUrl: imageUrl(name, 1),
    }));

  await prisma.brand.createMany({ data });

  return selectedRows<BrandSeedRow[]>(await prisma.brand.findMany({
    where: { slug: { in: data.map((brand) => brand.slug) } },
    select: { id: true },
  }));
}

async function seedCategories(): Promise<CategorySeedRow[]> {
  const levelOneInput = categorySeeds.map((category, index) => ({
      name: category.name,
      slug: slugify(category.name),
      level: 1,
      imageUrl: imageUrl(category.name, index + 1),
      displayOrder: index,
    }));

  await prisma.category.createMany({ data: levelOneInput });

  const levelOne = selectedRows<CategorySeedRow[]>(await prisma.category.findMany({
    where: { slug: { in: levelOneInput.map((category) => category.slug) } },
    select: { id: true, name: true, slug: true, level: true },
  }));

  const levelOneByName = new Map(levelOne.map((category) => [category.name, category]));
  const levelTwoInput = categorySeeds.flatMap((category) => {
    const parent = levelOneByName.get(category.name);
    if (!parent) return [];

    return category.children.map((child, index) => ({
      name: child.name,
      slug: `${parent.slug}-${slugify(child.name)}`,
      level: 2,
      parentId: parent.id,
      imageUrl: imageUrl(`${category.name} ${child.name}`, index + 1),
      displayOrder: index,
    }));
  });

  await prisma.category.createMany({ data: levelTwoInput });

  const levelTwo = selectedRows<CategorySeedRow[]>(await prisma.category.findMany({
    where: { slug: { in: levelTwoInput.map((category) => category.slug) } },
    select: { id: true, name: true, slug: true, level: true },
  }));

  const levelTwoBySlug = new Map(levelTwo.map((category) => [category.slug, category]));
  const levelThreeInput = categorySeeds.flatMap((category) =>
    category.children.flatMap((child) => {
      const parentSlug = `${slugify(category.name)}-${slugify(child.name)}`;
      const parent = levelTwoBySlug.get(parentSlug);
      if (!parent) return [];

      return child.children.map((leaf, index) => ({
        name: leaf,
        slug: `${parent.slug}-${slugify(leaf)}`,
        level: 3,
        parentId: parent.id,
        imageUrl: imageUrl(`${category.name} ${child.name} ${leaf}`, index + 1),
        displayOrder: index,
      }));
    }),
  );

  await prisma.category.createMany({ data: levelThreeInput });

  const levelThree = selectedRows<CategorySeedRow[]>(await prisma.category.findMany({
    where: { slug: { in: levelThreeInput.map((category) => category.slug) } },
    select: { id: true, name: true, slug: true, level: true },
  }));

  return [...levelOne, ...levelTwo, ...levelThree];
}

async function seedCollections(): Promise<CollectionSeedRow[]> {
  const names = [
    "New Season Essentials",
    "Trail Ready",
    "Gym Rotation",
    "Weekend Layers",
    "School Run",
    "City Commute",
    "Summer Movement",
    "Cold Weather Kit",
  ];

  const data = names.map((name, index) => ({
      name,
      slug: slugify(name),
      description: faker.commerce.productDescription(),
      coverImageUrl: imageUrl(name, index + 1),
      isActive: index !== names.length - 1,
    }));

  await prisma.collection.createMany({ data });

  return selectedRows<CollectionSeedRow[]>(await prisma.collection.findMany({
    where: { slug: { in: data.map((collection) => collection.slug) } },
    select: { id: true },
  }));
}

async function seedUsers(): Promise<UserSeedRow[]> {
  const password = await hashPassword(PASSWORD);
  const fixedUsers = [
    { name: "Wardrobe Admin", email: "admin@wardrobe.test", role: "admin" },
    { name: "Mina Staff", email: "staff1@wardrobe.test", role: "staff" },
    { name: "Jon Staff", email: "staff2@wardrobe.test", role: "staff" },
  ];
  const customers = Array.from({ length: 30 }).map((_, index) => ({
    name: faker.person.fullName(),
    email: `customer${index + 1}@wardrobe.test`,
    role: "customer",
  }));

  const data = [...fixedUsers, ...customers].map((user) => ({
      ...user,
      emailVerified: true,
      image: faker.image.avatar(),
    }));

  await prisma.user.createMany({ data });

  const users = selectedRows<UserSeedRow[]>(await prisma.user.findMany({
    where: { email: { in: data.map((user) => user.email) } },
    select: { id: true, name: true, role: true },
  }));

  await prisma.account.createMany({
    data: users.map((user) => ({
      userId: user.id,
      accountId: user.id,
      providerId: "credential",
      password,
    })),
  });

  return users;
}

async function seedAddresses(customers: UserSeedRow[]): Promise<AddressSeedRow[]> {
  const addressData = customers.flatMap((user) => {
    const count = faker.number.int({ min: 1, max: 2 });
    return Array.from({ length: count }).map((_, index) => ({
      userId: user.id,
      label: index === 0 ? "Home" : "Work",
      line1: faker.location.streetAddress(),
      line2: faker.datatype.boolean() ? faker.location.secondaryAddress() : null,
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      postalCode: faker.location.zipCode(),
      country: "US",
      isDefault: index === 0,
    }));
  });

  await prisma.address.createMany({ data: addressData });

  return selectedRows<AddressSeedRow[]>(await prisma.address.findMany({
    where: { userId: { in: customers.map((customer) => customer.id) } },
    select: {
      userId: true,
      line1: true,
      line2: true,
      city: true,
      state: true,
      postalCode: true,
      country: true,
    },
  }));
}

async function seedProducts(
  brands: BrandSeedRow[],
  categories: CategorySeedRow[],
): Promise<ProductSeedRow[]> {
  const leafCategories = categories.filter((category) => category.level === 3);
  const names = new Set<string>();

  while (names.size < PRODUCT_COUNT) {
    names.add(`${faker.commerce.productAdjective()} ${faker.commerce.productMaterial()} ${faker.commerce.product()}`);
  }

  const productData = Array.from(names).map((name, index) => {
    const brand = faker.helpers.arrayElement(brands);
    const category = faker.helpers.arrayElement(leafCategories);
    return {
      name,
      slug: `${slugify(name)}-${index + 1}`,
      description: faker.commerce.productDescription(),
      details: `${faker.commerce.productMaterial()} construction with everyday fit and easy care.`,
      brandId: brand.id,
      categoryId: category.id,
      isActive: index % 13 !== 0,
      isPublished: index % 9 !== 0,
      isFeatured: index < 10,
    };
  });

  await prisma.product.createMany({ data: productData });

  return selectedRows<ProductSeedRow[]>(await prisma.product.findMany({
    where: { slug: { in: productData.map((product) => product.slug) } },
    select: { id: true, name: true },
  }));
}

async function seedVariantsAndImages(products: ProductSeedRow[]): Promise<VariantSeedRow[]> {
  const sizes = ["XS", "S", "M", "L", "XL", "One Size"];
  const colors = ["Black", "Navy", "White", "Olive", "Stone", "Rust"];

  const variantData = products.flatMap((product, productIndex) => {
      const count = faker.number.int({ min: 2, max: 4 });
      return Array.from({ length: count }).map((_, index) => {
        const size = sizes[(productIndex + index) % sizes.length];
        const color = colors[(productIndex + index * 2) % colors.length];
        const lowStockThreshold = faker.number.int({ min: 3, max: 8 });
        const stock = index === 0 && productIndex % 7 === 0
          ? faker.number.int({ min: 0, max: lowStockThreshold })
          : faker.number.int({ min: lowStockThreshold + 1, max: 80 });

        return {
          productId: product.id,
          sku: `WRD-${String(productIndex + 1).padStart(3, "0")}-${String(index + 1).padStart(2, "0")}`,
          size,
          color,
          stock,
          lowStockThreshold,
          priceCents: cents(18, 180),
        };
      });
    });

  await prisma.productVariant.createMany({ data: variantData });

  const variants = selectedRows<VariantSeedRow[]>(await prisma.productVariant.findMany({
    where: { sku: { in: variantData.map((variant) => variant.sku) } },
    select: { id: true, size: true, color: true, priceCents: true },
  }));

  await prisma.productImage.createMany({
    data: products.flatMap((product) => {
      const count = faker.number.int({ min: 2, max: 3 });
      return Array.from({ length: count }).map((_, index) => ({
        productId: product.id,
        url: imageUrl(product.name, index + 1),
        alt: product.name,
        displayOrder: index,
      }));
    }),
  });

  return variants;
}

async function seedCollectionProducts(
  collections: CollectionSeedRow[],
  products: ProductSeedRow[],
): Promise<void> {
  await prisma.collectionProduct.createMany({
    data: collections.flatMap((collection) =>
      pickMany(products, faker.number.int({ min: 6, max: 12 })).map((product, index) => ({
        collectionId: collection.id,
        productId: product.id,
        displayOrder: index,
      })),
    ),
    skipDuplicates: true,
  });
}

async function seedOrders(
  customers: UserSeedRow[],
  addresses: AddressSeedRow[],
  variants: VariantSeedRow[],
): Promise<void> {
  const customerAddresses = new Map<string, AddressSeedRow[]>();
  addresses.forEach((address) => {
    const existing = customerAddresses.get(address.userId) ?? [];
    customerAddresses.set(address.userId, [...existing, address]);
  });

  const orderInputs = Array.from({ length: 50 }).map((_, index) => {
    const user = faker.helpers.arrayElement(customers);
    const address = faker.helpers.arrayElement(customerAddresses.get(user.id) ?? addresses);
    return {
      userId: user.id,
      status: Object.values(OrderStatus)[index % Object.values(OrderStatus).length],
      addressSnapshot: JSON.stringify({
        name: user.name,
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
      }),
      paymentIntentId: `pi_test_${faker.string.alphanumeric(24)}`,
      shippingMethod: index % 4 === 0 ? "Express" : "Standard",
      createdAt: faker.date.recent({ days: 120 }),
    };
  });

  const orderData = orderInputs.map((order) => ({
      ...order,
      shippingCents: order.shippingMethod === "Express" ? 1499 : 599,
      taxCents: 0,
      subtotalCents: 0,
      totalCents: 0,
    }));

  await prisma.order.createMany({ data: orderData });

  const orders = selectedRows<OrderSeedRow[]>(await prisma.order.findMany({
    where: {
      paymentIntentId: {
        in: orderData
          .map((order) => order.paymentIntentId)
          .filter((id): id is string => typeof id === "string"),
      },
    },
    select: { id: true, shippingCents: true },
  }));

  const orderItems = orders.flatMap((order) => {
    const pickedVariants = pickMany(variants, faker.number.int({ min: 1, max: 4 }));
    return pickedVariants.map((variant) => ({
      orderId: order.id,
      variantId: variant.id,
      productName: faker.commerce.productName(),
      variantLabel: `${variant.size} / ${variant.color}`,
      priceCents: variant.priceCents,
      quantity: faker.number.int({ min: 1, max: 3 }),
      imageUrl: imageUrl("Order item", 1),
    }));
  });

  await prisma.orderItem.createMany({ data: orderItems });

  await Promise.all(
    orders.map((order) => {
      const items = orderItems.filter((item) => item.orderId === order.id);
      const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
      const taxCents = Math.round(subtotalCents * 0.08);
      const shippingCents = order.shippingCents;

      return prisma.order.update({
        where: { id: order.id },
        data: {
          subtotalCents,
          taxCents,
          totalCents: subtotalCents + taxCents + shippingCents,
        },
      });
    }),
  );
}

async function seedReviews(customers: UserSeedRow[], products: ProductSeedRow[]): Promise<void> {
  await prisma.review.createMany({
    data: Array.from({ length: 40 }).map((_, index) => {
      const status = index % 5 === 0
        ? ReviewStatus.REJECTED
        : index % 3 === 0
          ? ReviewStatus.PENDING
          : ReviewStatus.APPROVED;

      return {
        productId: faker.helpers.arrayElement(products).id,
        userId: faker.helpers.arrayElement(customers).id,
        rating: faker.number.int({ min: 2, max: 5 }),
        body: faker.lorem.sentences({ min: 1, max: 3 }),
        status,
        isApproved: status === ReviewStatus.APPROVED,
      };
    }),
  });
}

async function seedDiscounts(
  collections: CollectionSeedRow[],
  brands: BrandSeedRow[],
  categories: CategorySeedRow[],
  products: ProductSeedRow[],
): Promise<void> {
  const now = new Date();
  const couponData = [
      {
        code: "WELCOME15",
        type: DiscountType.PERCENTAGE,
        valueCents: 15,
        minPurchaseCents: 5000,
        maxDiscountCents: 3000,
        usageLimit: 500,
        validFrom: faker.date.recent({ days: 10 }),
        validUntil: faker.date.soon({ days: 45 }),
        isActive: true,
      },
      {
        code: "TAKE20",
        type: DiscountType.FIXED_AMOUNT,
        valueCents: 2000,
        minPurchaseCents: 10000,
        usageLimit: 200,
        validFrom: faker.date.recent({ days: 5 }),
        validUntil: faker.date.soon({ days: 30 }),
        isActive: true,
      },
      {
        code: "TRAIL10",
        type: DiscountType.PERCENTAGE,
        valueCents: 10,
        minPurchaseCents: 7500,
        maxDiscountCents: 2500,
        usageLimit: 150,
        validFrom: faker.date.recent({ days: 20 }),
        validUntil: faker.date.soon({ days: 60 }),
        isActive: true,
      },
      {
        code: "EXPIRED25",
        type: DiscountType.PERCENTAGE,
        valueCents: 25,
        minPurchaseCents: 8000,
        maxDiscountCents: 5000,
        usageLimit: 100,
        usageCount: 43,
        validFrom: faker.date.past({ years: 1 }),
        validUntil: faker.date.recent({ days: 30 }),
        isActive: false,
      },
      {
        code: "SHIPFREE",
        type: DiscountType.FIXED_AMOUNT,
        valueCents: 599,
        minPurchaseCents: 7500,
        usageLimit: 300,
        validFrom: now,
        validUntil: faker.date.soon({ days: 90 }),
        isActive: true,
      },
    ];

  await prisma.coupon.createMany({ data: couponData });

  const coupons = selectedRows<Array<{ id: string }>>(await prisma.coupon.findMany({
    where: { code: { in: couponData.map((coupon) => coupon.code) } },
    select: { id: true },
  }));

  await prisma.collectionCoupon.createMany({
    data: coupons.slice(0, 3).map((coupon, index) => ({
      couponId: coupon.id,
      collectionId: collections[index % collections.length].id,
    })),
  });

  const promotionData = [
      {
        name: "Featured Product Deal",
        code: "FEATURED-DEAL",
        type: PromotionType.PRODUCT_DISCOUNT,
        discountType: DiscountType.PERCENTAGE,
        discountValueCents: 20,
        validFrom: faker.date.recent({ days: 3 }),
        validUntil: faker.date.soon({ days: 20 }),
        isActive: true,
      },
      {
        name: "Free Shipping Weekend",
        code: "FREE-WEEKEND",
        type: PromotionType.FREE_SHIPPING,
        minPurchaseCents: 5000,
        validFrom: faker.date.recent({ days: 2 }),
        validUntil: faker.date.soon({ days: 12 }),
        isActive: true,
        applyToAllProducts: true,
      },
      {
        name: "Cart Saver",
        code: "CART-SAVER",
        type: PromotionType.CART_DISCOUNT,
        discountType: DiscountType.FIXED_AMOUNT,
        discountValueCents: 1500,
        minPurchaseCents: 12000,
        validFrom: faker.date.recent({ days: 2 }),
        validUntil: faker.date.soon({ days: 40 }),
        isActive: true,
      },
      {
        name: "Last Season Markdowns",
        type: PromotionType.PRODUCT_DISCOUNT,
        discountType: DiscountType.PERCENTAGE,
        discountValueCents: 35,
        validFrom: faker.date.past({ years: 1 }),
        validUntil: faker.date.recent({ days: 60 }),
        isActive: false,
        excludeSaleItems: true,
      },
    ];

  await prisma.promotion.createMany({ data: promotionData });

  const promotions = selectedRows<Array<{ id: string }>>(await prisma.promotion.findMany({
    where: { name: { in: promotionData.map((promotion) => promotion.name) } },
    select: { id: true },
  }));

  const leafCategories = categories.filter((category) => category.level === 3);

  await Promise.all([
    prisma.promotionProduct.createMany({
      data: pickMany(products, 8).map((product) => ({
        promotionId: promotions[0].id,
        productId: product.id,
      })),
    }),
    prisma.promotionBrand.createMany({
      data: pickMany(brands, 3).map((brand) => ({
        promotionId: promotions[1].id,
        brandId: brand.id,
      })),
    }),
    prisma.promotionCategory.createMany({
      data: pickMany(leafCategories, 4).map((category) => ({
        promotionId: promotions[2].id,
        categoryId: category.id,
      })),
    }),
    prisma.promotionCollection.createMany({
      data: pickMany(collections, 2).map((collection) => ({
        promotionId: promotions[3].id,
        collectionId: collection.id,
      })),
    }),
  ]);
}

async function seedWishlistsAndCarts(
  customers: UserSeedRow[],
  products: ProductSeedRow[],
  variants: VariantSeedRow[],
): Promise<void> {
  await prisma.wishlist.createMany({
    data: customers.map((customer) => ({ userId: customer.id })),
  });

  const wishlists = selectedRows<Array<{ id: string }>>(await prisma.wishlist.findMany({
    where: { userId: { in: customers.map((customer) => customer.id) } },
    select: { id: true },
  }));

  await prisma.wishlistItem.createMany({
    data: wishlists.flatMap((wishlist) =>
      pickMany(products, faker.number.int({ min: 2, max: 5 })).map((product) => ({
        wishlistId: wishlist.id,
        productId: product.id,
      })),
    ),
    skipDuplicates: true,
  });

  const cartCustomers = pickMany(customers, 5);

  await prisma.cart.createMany({
    data: cartCustomers.map((customer) => ({ userId: customer.id })),
  });

  const carts = selectedRows<Array<{ id: string }>>(await prisma.cart.findMany({
    where: { userId: { in: cartCustomers.map((customer) => customer.id) } },
    select: { id: true },
  }));

  await prisma.cartItem.createMany({
    data: carts.flatMap((cart) =>
      pickMany(variants, faker.number.int({ min: 1, max: 3 })).map((variant) => ({
        cartId: cart.id,
        variantId: variant.id,
        quantity: faker.number.int({ min: 1, max: 3 }),
      })),
    ),
    skipDuplicates: true,
  });
}

async function main(): Promise<void> {
  faker.seed(42);

  await resetDatabase();
  await seedStoreSettings();

  const [brands, categories, collections, users] = await Promise.all([
    seedBrands(),
    seedCategories(),
    seedCollections(),
    seedUsers(),
  ]);

  const customers = users.filter((user) => user.role === "customer");
  const addresses = await seedAddresses(customers);
  const products = await seedProducts(brands, categories);
  const variants = await seedVariantsAndImages(products);

  await Promise.all([
    seedCollectionProducts(collections, products),
    seedOrders(customers, addresses, variants),
    seedReviews(customers, products),
    seedDiscounts(collections, brands, categories, products),
    seedWishlistsAndCarts(customers, products, variants),
  ]);
}

main()
  .then(async () => {
    const [
      users,
      brands,
      categories,
      products,
      variants,
      collections,
      orders,
      reviews,
      coupons,
      promotions,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.brand.count(),
      prisma.category.count(),
      prisma.product.count(),
      prisma.productVariant.count(),
      prisma.collection.count(),
      prisma.order.count(),
      prisma.review.count(),
      prisma.coupon.count(),
      prisma.promotion.count(),
    ]);

    process.stdout.write(
      [
        "Seed complete:",
        `${users} users`,
        `${brands} brands`,
        `${categories} categories`,
        `${products} products`,
        `${variants} variants`,
        `${collections} collections`,
        `${orders} orders`,
        `${reviews} reviews`,
        `${coupons} coupons`,
        `${promotions} promotions`,
      ].join(" ") + "\n",
    );
  })
  .catch((error: unknown) => {
    process.stderr.write(error instanceof Error ? `${error.message}\n` : "Seed failed.\n");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
