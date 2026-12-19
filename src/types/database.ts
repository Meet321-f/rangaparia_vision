export type Gender = 'Men' | 'Women' | 'Kids' | 'Unisex';

export type ProductType = 
  | 'Eyeglasses' 
  | 'Sunglasses' 
  | 'Contact Lenses' 
  | 'Optical Lenses' 
  | 'Accessories';

export type AppointmentService = 
  | 'Comprehensive Eye Exam' 
  | 'Contact Lens Fitting' 
  | 'Children Vision Check' 
  | 'Computer Vision Strain Consultation' 
  | 'Retinal Evaluation';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export type PaymentMethod = 'cod' | 'store_pickup' | 'online_card' | 'upi';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type DiscountType = 'percentage' | 'fixed';

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  is_lens_brand: boolean;
  show_in_marquee: boolean;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface Banner {
  id: number;
  title: string;
  image_path: string;
  image_url?: string;
  subtitle?: string;
  button_text?: string;
  target_url?: string | null;
  link_url?: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_path: string;
  alt_text?: string | null;
  display_order?: number;
}

export interface Product {
  id: number;
  sku: string;
  model_number: string | null;
  name: string;
  slug: string;
  brand_id: number | null;
  category_id: number | null;
  gender: Gender;
  product_type: ProductType;
  frame_shape: string | null;
  frame_material: string | null;
  frame_color: string | null;
  lens_color: string | null;
  lens_type: string | null;
  size: string | null;
  product_weight: number | null;
  short_description: string | null;
  description: string | null;
  price: number;
  discount_price: number | null;
  stock_quantity: number;
  primary_image: string | null;
  hover_image: string | null;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_trending: boolean;
  is_special_offer: boolean;
  is_active: boolean;
  seo_title: string | null;
  meta_description: string | null;
  created_at?: string;
  updated_at?: string;
  // Joins
  brand?: Brand | null;
  category?: Category | null;
  product_images?: ProductImage[];
}

export interface Offer {
  id: number;
  code: string;
  title: string;
  description: string | null;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount: number;
  start_date: string | null;
  end_date: string | null;
  valid_until?: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface Appointment {
  id: number;
  appointment_number: string;
  user_id?: number | null;
  full_name: string;
  email: string;
  phone: string;
  appointment_date: string;
  preferred_time: string;
  service_type: AppointmentService;
  notes: string | null;
  status: AppointmentStatus;
  admin_remarks?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  id?: number;
  order_id?: number;
  product_id: number;
  product_name: string;
  product_sku: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  product?: Product;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: number | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_cost: number;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  order_notes?: string | null;
  created_at?: string;
  updated_at?: string;
  order_items?: OrderItem[];
}

export interface SiteSetting {
  id: number;
  setting_key: string;
  setting_value: string | null;
  setting_group: string;
}

export interface CartItem {
  id?: number;
  product_id: number;
  product: Product;
  quantity: number;
}
