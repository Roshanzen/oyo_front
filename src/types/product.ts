export interface Brand {
  id: number | string;
  name: string;
  slug: string;
  logo?: string | null;
  logo_url?: string | null;
  product_count?: number;
}

export interface Category {
  id: string;
  db_id?: number;
  name: string;
  name_ne?: string;
  slug: string;
  parent?: string | number | null;
  parent_id?: string | number | null;
  icon?: string;
  icon_url?: string;
  image_url?: string | null;
  imageUrl?: string | null;
  image?: string | { url?: string; src?: string; file?: string; path?: string } | null;
  cover_image?: string | null;
  coverImage?: string | null;
  ordering?: number;
  item_count: number;
  product_count?: number;
  accent?: string;
  description: string;
  is_edible?: boolean;
  category_group?: 'fresh_food' | 'retail' | string;
  is_active?: boolean;
  subcategories?: Category[];
}

export interface ProductColorOption {
  name: string;
  color_code?: string;
  image_url?: string | null;
  in_stock?: boolean;
}

export interface ProductVariant {
  id: string;
  sku?: string;
  name: string;
  unit?: string;
  price: number;
  original_price: number;
  selling_price?: number;
  regular_price?: number;
  discounted_price?: number;
  stock: number;
  stock_quantity?: number;
  in_stock?: boolean;
  is_available?: boolean;
  is_active?: boolean;
  is_default?: boolean;
  color?: string;
  color_name?: string;
  color_code?: string;
  size?: string;
  weight?: string;
  image_url?: string | null;
  attributes?: Record<string, any>;
}

export interface Product {
  id: string;
  db_id?: number;
  name: string;
  slug: string;
  base_sku?: string;
  brand?: string | { id: string | number; name: string; slug: string } | null;
  status?: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | string;
  category: { id: string; name: string; slug: string };
  categories?: Array<{ id: string; name: string; slug: string; parent_slug?: string | null; parent_name?: string | null }>;
  category_ids?: string[];
  category_slugs?: string[];
  category_slug?: string;
  product_type?: 'SIMPLE' | 'VARIABLE' | string;
  variation_attributes?: Array<{ name: string; values: string[] }>;
  vendor: {
    id: string;
    name: string;
    slug?: string;
    phone?: string;
    rating: number;
    delivery_time_mins: string;
    verified?: boolean;
    is_online?: boolean;
    max_local_delivery_km?: number;
  };
  store_name?: string;
  store_slug?: string;
  store_latitude?: number | string | null;
  store_longitude?: number | string | null;
  original_price: number;
  discounted_price: number;
  price?: number;
  selling_price?: number;
  regular_price?: number;
  discount_percentage: number;
  unit: string;
  unit_label?: string;
  stock: number;
  low_stock_threshold?: number;
  in_stock: boolean;
  is_organic: boolean;
  is_edible?: boolean;
  is_veg?: boolean | null;
  prep_or_harvest_note?: string;
  rating: number;
  reviews_count: number;
  order_count?: number;
  image_url: string;
  gallery: string[];
  gallery_items?: { id: number; image_url: string; alt_text?: string; sort_order: number; is_primary: boolean }[];
  description: string;
  origin: string;
  catalog_group_key?: string;
  meta_title?: string;
  meta_description?: string;
  video_url?: string;
  show_in_nearby?: boolean;
  is_trending?: boolean;
  is_best_selling?: boolean;
  is_new_arrival?: boolean;
  is_hot_deal?: boolean;
  storefront_sections?: string[];
  frames_360?: { id: string | number; image_url: string; frame_order: number }[];
  specifications?: Record<string, any>;
  frequently_bought_together?: Product[];
  same_store_products?: Product[];
  similar_items?: Product[];
  you_might_also_like?: Product[];
  variants: ProductVariant[];
  has_variants?: boolean;
  available_colors?: ProductColorOption[];
  available_sizes?: string[];
  sections: string[];
  created_at?: string;
}

export interface StoreOfferComparison {
  product_id: string;
  product_slug: string;
  product_name: string;
  store_id: string;
  store_name: string;
  store_slug: string;
  store_address: string;
  vendor_name: string;
  vendor_slug: string;
  default_variant_id: string | null;
  price: number;
  original_price: number;
  discount_percentage: number;
  stock_quantity: number;
  in_stock: boolean;
  distance_km: number | null;
  delivery_time: string;
  is_current_product: boolean;
  is_best_price: boolean;
  is_nearest_store: boolean;
}

export interface Promotion {
  id: string;
  db_id?: number | string;
  title: string;
  title_ne?: string;
  subtitle: string;
  subtitle_ne?: string;
  badge: string;
  badge_ne?: string;
  cta_text: string;
  cta_text_ne?: string;
  cta_category: string;
  destination_url?: string | null;
  image: string;
  code?: string;
  color_theme?: string;
  placement?: string;
  sort_order?: number;
  is_active?: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface Advertisement {
  id: string;
  db_id: number | string;
  title: string;
  title_ne?: string;
  subtitle: string;
  subtitle_ne?: string;
  brand_name?: string;
  brand_logo?: string;
  offer_text?: string;
  offer_text_ne?: string;
  badge?: string;
  badge_ne?: string;
  cta_text?: string;
  cta_text_ne?: string;
  image_url: string;
  destination_url: string;
  placement: string;
  priority: number;
  is_active: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
  clicks_count: number;
}

export interface ReviewItem {
  id: number;
  rating: number;
  title?: string | null;
  comment: string;
  author_name: string;
  is_verified_purchase: boolean;
  created_at: string;
}

export interface HeroBanner {
  id: number;
  image: string;
  image_url: string;
  target_url: string;
  alt_text: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}
