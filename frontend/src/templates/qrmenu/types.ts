
export type Business = {
  id: string;
  name: string;
  name_en: string | null;
  slug: string;
  business_type: string;
  logo_url: string | null;
  cover_url: string | null;
  tagline: string | null;
  accent_color: string;
  font_family: string;
  name_style: string;
  address_public: string | null;
  phone_public: string | null;
  latitude: number | null;
  longitude: number | null;
  instagram_url: string | null;
  telegram_url: string | null;
  whatsapp_url: string | null;
  bale_url: string | null;
  x_url: string | null;
  show_footer_brand: boolean;
};

export type Category = {
  id: string;
  name: string;
  description: string | null;
  item_count: number;
  icon_emoji: string | null;
  icon_3d_url: string | null;
  icon_type: string;
};

export type Item = {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  available: boolean;
  tags: string[];
  calories: number | null;
  prep_minutes: number | null;
};

export type FullMenu = {
  business: Business;
  categories: Category[];
  items: Item[];
};

export type AccentName =
  | 'orange' | 'gold' | 'wine' | 'rose'
  | 'purple' | 'blue' | 'green' | 'slate';
