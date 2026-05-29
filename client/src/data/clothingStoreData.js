/** Demo clothing store — reliable Pexels image URLs for screenshots. */
export const USE_DEMO_CLOTHING_STORE = true;

export const STORE_NAME = 'ThreadLine';
export const CURRENCY = '$';

/** Pexels CDN — stable hotlink-friendly URLs */
const px = (id, w = 500) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${Math.round(w * 1.25)}&dpr=1`;

export const DEMO_CATEGORIES = [
  {
    id: 'cat-men',
    name: 'Men',
    slug: 'men',
    image1: px(1183266, 120),
    image2: px(1043474, 120),
  },
  {
    id: 'cat-women',
    name: 'Women',
    slug: 'women',
    image1: px(985635, 120),
    image2: px(1462637, 120),
  },
  {
    id: 'cat-accessories',
    name: 'Accessories',
    slug: 'accessories',
    image1: px(1152077, 120),
    image2: px(267392, 120),
  },
  {
    id: 'cat-new',
    name: 'New Arrivals',
    slug: 'new-arrivals',
    image1: px(1926769, 120),
    image2: px(1485031, 120),
  },
];

export const DEMO_PRODUCTS = [
  {
    id: 'p-oxford',
    title: 'Classic Oxford Shirt',
    description: 'Crisp cotton shirt for office or weekend.',
    price: 49,
    category: 'men',
    isFeatured: true,
    image: px(297933, 600),
  },
  {
    id: 'p-denim',
    title: 'Slim Fit Denim Jacket',
    description: 'Medium wash denim with modern cut.',
    price: 89,
    category: 'men',
    isFeatured: true,
    image: px(1598507, 600),
  },
  {
    id: 'p-chinos',
    title: 'Tailored Chino Pants',
    description: 'Comfort stretch fabric, tapered leg.',
    price: 59,
    category: 'men',
    isFeatured: false,
    image: px(1598505, 600),
  },
  {
    id: 'p-midi',
    title: 'Floral Midi Dress',
    description: 'Lightweight fabric, perfect for spring.',
    price: 72,
    category: 'women',
    isFeatured: true,
    image: px(985635, 600),
  },
  {
    id: 'p-blazer',
    title: 'Structured Blazer',
    description: 'Elevated everyday layering piece.',
    price: 95,
    category: 'women',
    isFeatured: true,
    image: px(1462637, 600),
  },
  {
    id: 'p-knit',
    title: 'Soft Knit Sweater',
    description: 'Cozy merino blend in neutral tones.',
    price: 65,
    category: 'women',
    isFeatured: false,
    image: px(6311392, 600),
  },
  {
    id: 'p-tote',
    title: 'Leather Tote Bag',
    description: 'Spacious everyday carry with gold hardware.',
    price: 120,
    category: 'accessories',
    isFeatured: true,
    image: px(1152077, 600),
  },
  {
    id: 'p-sneakers',
    title: 'Minimal White Sneakers',
    description: 'Clean leather upper, cushioned sole.',
    price: 78,
    category: 'accessories',
    isFeatured: false,
    image: px(2529148, 600),
  },
  {
    id: 'p-sunglasses',
    title: 'Aviator Sunglasses',
    description: 'UV400 protection with metal frame.',
    price: 35,
    category: 'accessories',
    isFeatured: false,
    image: px(701877, 600),
  },
  {
    id: 'p-coat',
    title: 'Wool Blend Overcoat',
    description: 'Statement outerwear for the season.',
    price: 149,
    category: 'new-arrivals',
    isFeatured: true,
    image: px(1926769, 600),
  },
  {
    id: 'p-hoodie',
    title: 'Oversized Street Hoodie',
    description: 'Heavy cotton fleece, relaxed fit.',
    price: 55,
    category: 'new-arrivals',
    isFeatured: true,
    image: px(1043474, 600),
  },
  {
    id: 'p-set',
    title: 'Lounge Matching Set',
    description: 'Soft jersey top and jogger combo.',
    price: 68,
    category: 'new-arrivals',
    isFeatured: false,
    image: px(1485031, 600),
  },
];

export const HERO_IMAGES = {
  desktop: px(1485031, 1400),
  mobile: px(1926769, 900),
  longBanner: px(1884584, 1400),
  newsletter: px(996329, 1400),
};

export const FALLBACK_PRODUCT_IMAGE = px(297933, 600);

export function getDemoFeaturedProducts() {
  return DEMO_PRODUCTS.filter((p) => p.isFeatured);
}

export function getDemoProductCounts() {
  const counts = {};
  DEMO_PRODUCTS.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });
  return counts;
}

export function getDemoProductsByCategory() {
  const grouped = {};
  DEMO_PRODUCTS.forEach((p) => {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  });
  return grouped;
}

export function getDemoCategorySlugs() {
  return DEMO_CATEGORIES.map((c) => c.slug).filter((slug) =>
    DEMO_PRODUCTS.some((p) => p.category === slug)
  );
}

export function getDemoProductById(productId) {
  return DEMO_PRODUCTS.find((p) => p.id === productId) || null;
}

export function formatItemCount(n) {
  const count = Math.abs(Number(n)) || 0;
  return count === 1 ? '1 item' : `${count} items`;
}
