export type UserRole =
  | "super_admin"
  | "restaurant_owner"
  | "chef"
  | "waiter"
  | "delivery_staff"
  | "customer";

export type Language = "en" | "so";

export type OrderStatus =
  | "order_received"
  | "order_confirmed"
  | "preparing"
  | "cooking"
  | "quality_checking"
  | "ready"
  | "served"
  | "completed"
  | "cancelled";

export type ReservationStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentMethod = "evc_plus" | "zaad" | "sahal" | "cash";
export type PaymentStatus = "pending_verification" | "verified" | "rejected";
export type DeliveryStatus =
  | "pending_assignment"
  | "assigned"
  | "picked_up"
  | "on_the_way"
  | "delivered"
  | "failed";

export interface Profile {
  id: string;
  restaurant_id: string | null;
  role_id: string;
  role_name?: UserRole;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  preferred_language: Language;
  status: "active" | "inactive" | "suspended";
  created_at: string;
}

export interface Ingredient {
  id: string;
  name_en: string;
  name_so: string;
  quantity: number;
  unit: string;
  is_dairy: boolean;
  is_gluten: boolean;
  is_peanut: boolean;
}

export interface Allergen {
  id: string;
  code: string;
  name_en: string;
  name_so: string;
  severity_level: "low" | "medium" | "high";
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  category_name_en?: string;
  category_name_so?: string;
  name_en: string;
  name_so: string;
  description_en: string;
  description_so: string;
  price: number;
  image_url: string;
  preparation_steps_en: string[];
  preparation_steps_so: string[];
  cooking_time_minutes: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  is_spicy: boolean;
  is_dry_or_chewy: boolean;
  is_available: boolean;
  is_featured: boolean;
  model_3d_type: "plate" | "bowl" | "cup" | "burger" | "steak" | "platter";
  glb_model_url?: string;
  model_scale?: number;
  ar_enabled?: boolean;
  ingredients: Ingredient[];
  allergens: Allergen[];
  recommended_item_ids?: string[];
}

export interface OrderItem {
  id: string;
  menu_item_id: string;
  item_name_en: string;
  item_name_so: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  special_instructions?: string;
}

export interface Order {
  id: string;
  restaurant_id: string;
  customer_id: string | null;
  table_id: string | null;
  table_number?: string;
  order_type: "dine_in" | "delivery" | "takeaway";
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  special_notes?: string;
  allergy_acknowledged: boolean;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface RestaurantTable {
  id: string;
  table_number: string;
  capacity: number;
  location: "indoor" | "outdoor" | "vip";
  qr_code_token: string;
  status: "available" | "occupied" | "reserved" | "maintenance";
}

export interface Reservation {
  id: string;
  table_id: string | null;
  table_number?: string;
  customer_name: string;
  customer_phone: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  seating_preference: "indoor" | "outdoor" | "vip";
  special_requests?: string;
  status: ReservationStatus;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  type: "new_order" | "food_ready" | "assistance_request" | "reservation" | "delivery_update" | "payment_confirmation" | "system";
  title_en: string;
  title_so: string;
  message_en: string;
  message_so: string;
  target_role?: UserRole;
  is_read: boolean;
  created_at: string;
}
