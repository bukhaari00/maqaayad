-- Smart Restaurant Management System (Maqaayad)
-- Phase 2: Complete Database Schema, Functions, Triggers, and RLS Policies

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. ROLES & PERMISSIONS
-- ==========================================
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL CHECK (name IN ('super_admin', 'restaurant_owner', 'chef', 'waiter', 'delivery_staff', 'customer')),
  display_name_en TEXT NOT NULL,
  display_name_so TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- ==========================================
-- 2. RESTAURANTS & SETTINGS
-- ==========================================
CREATE TABLE IF NOT EXISTS restaurants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description_en TEXT,
  description_so TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  logo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS restaurant_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID UNIQUE REFERENCES restaurants(id) ON DELETE CASCADE,
  default_language TEXT NOT NULL DEFAULT 'en' CHECK (default_language IN ('en', 'so')),
  currency TEXT NOT NULL DEFAULT 'USD',
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 2.50,
  tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  evc_plus_number TEXT,
  zaad_number TEXT,
  sahal_number TEXT,
  opening_time TIME NOT NULL DEFAULT '07:00',
  closing_time TIME NOT NULL DEFAULT '23:00',
  allow_qr_ordering BOOLEAN NOT NULL DEFAULT TRUE,
  allow_reservations BOOLEAN NOT NULL DEFAULT TRUE,
  allow_delivery BOOLEAN NOT NULL DEFAULT TRUE,
  maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 3. PROFILES (Extends Supabase Auth)
-- ==========================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  role_id UUID REFERENCES roles(id) ON DELETE RESTRICT,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'so')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 4. TABLES & QR CODES
-- ==========================================
CREATE TABLE IF NOT EXISTS tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  table_number TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 4,
  location TEXT NOT NULL DEFAULT 'indoor' CHECK (location IN ('indoor', 'outdoor', 'vip')),
  qr_code_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved', 'maintenance')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (restaurant_id, table_number)
);

-- ==========================================
-- 5. MENU CATEGORIES, ITEMS, INGREDIENTS, ALLERGENS
-- ==========================================
CREATE TABLE IF NOT EXISTS menu_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  name_en TEXT NOT NULL,
  name_so TEXT NOT NULL,
  description_en TEXT,
  description_so TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menu_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  category_id UUID REFERENCES menu_categories(id) ON DELETE SET NULL,
  name_en TEXT NOT NULL,
  name_so TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_so TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  image_url TEXT,
  preparation_steps_en TEXT[] DEFAULT '{}',
  preparation_steps_so TEXT[] DEFAULT '{}',
  cooking_time_minutes INTEGER NOT NULL DEFAULT 15,
  calories INTEGER,
  protein_g NUMERIC(6, 2),
  carbs_g NUMERIC(6, 2),
  fat_g NUMERIC(6, 2),
  is_spicy BOOLEAN NOT NULL DEFAULT FALSE,
  is_dry_or_chewy BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  model_3d_type TEXT DEFAULT 'plate' CHECK (model_3d_type IN ('plate', 'bowl', 'cup', 'burger', 'steak', 'platter')),
  recommended_item_ids UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  name_en TEXT NOT NULL,
  name_so TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT 'g',
  is_dairy BOOLEAN NOT NULL DEFAULT FALSE,
  is_gluten BOOLEAN NOT NULL DEFAULT FALSE,
  is_peanut BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS food_ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_item_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
  ingredient_id UUID REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity NUMERIC(10, 2) NOT NULL DEFAULT 1,
  unit TEXT NOT NULL DEFAULT 'g',
  UNIQUE (menu_item_id, ingredient_id)
);

CREATE TABLE IF NOT EXISTS allergens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_so TEXT NOT NULL,
  severity_level TEXT NOT NULL DEFAULT 'high' CHECK (severity_level IN ('low', 'medium', 'high'))
);

CREATE TABLE IF NOT EXISTS food_allergens (
  menu_item_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
  allergen_id UUID REFERENCES allergens(id) ON DELETE CASCADE,
  notes_en TEXT,
  notes_so TEXT,
  PRIMARY KEY (menu_item_id, allergen_id)
);

-- ==========================================
-- 6. CUSTOMER PREFERENCES
-- ==========================================
CREATE TABLE IF NOT EXISTS customer_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_token TEXT,
  allergies TEXT[] DEFAULT '{}',
  dietary_restrictions TEXT[] DEFAULT '{}',
  spice_tolerance TEXT DEFAULT 'medium' CHECK (spice_tolerance IN ('none', 'mild', 'medium', 'hot')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 7. ORDERS & ORDER WORKFLOW
-- ==========================================
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
  guest_session_token TEXT,
  order_type TEXT NOT NULL CHECK (order_type IN ('dine_in', 'delivery', 'takeaway')),
  status TEXT NOT NULL DEFAULT 'order_received' CHECK (
    status IN (
      'order_received',
      'order_confirmed',
      'preparing',
      'cooking',
      'quality_checking',
      'ready',
      'served',
      'completed',
      'cancelled'
    )
  ),
  subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  special_notes TEXT,
  allergy_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id UUID REFERENCES menu_items(id) ON DELETE SET NULL,
  item_name_en TEXT NOT NULL,
  item_name_so TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL,
  special_instructions TEXT
);

CREATE TABLE IF NOT EXISTS order_status_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  changed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 8. RESERVATIONS
-- ==========================================
CREATE TABLE IF NOT EXISTS reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 90,
  guest_count INTEGER NOT NULL CHECK (guest_count > 0),
  seating_preference TEXT NOT NULL DEFAULT 'indoor' CHECK (seating_preference IN ('indoor', 'outdoor', 'vip')),
  special_requests TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 9. NOTIFICATIONS
-- ==========================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  target_role TEXT CHECK (target_role IN ('super_admin', 'restaurant_owner', 'chef', 'waiter', 'delivery_staff', 'customer')),
  type TEXT NOT NULL CHECK (type IN ('new_order', 'food_ready', 'assistance_request', 'reservation', 'delivery_update', 'payment_confirmation', 'system')),
  title_en TEXT NOT NULL,
  title_so TEXT NOT NULL,
  message_en TEXT NOT NULL,
  message_so TEXT NOT NULL,
  related_order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 10. PAYMENTS (Manual Mobile Money Verification)
-- ==========================================
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('evc_plus', 'zaad', 'sahal', 'cash')),
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  transaction_reference TEXT,
  sender_phone TEXT,
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'verified', 'rejected')),
  verified_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 11. DELIVERY ORDERS
-- ==========================================
CREATE TABLE IF NOT EXISTS delivery_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  delivery_staff_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_instructions TEXT,
  delivery_status TEXT NOT NULL DEFAULT 'assigned' CHECK (delivery_status IN ('pending_assignment', 'assigned', 'picked_up', 'on_the_way', 'delivered', 'failed')),
  picked_up_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 12. INVENTORY & TRANSACTIONS
-- ==========================================
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  ingredient_id UUID REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity_in_stock NUMERIC(10, 2) NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'kg',
  reorder_level NUMERIC(10, 2) NOT NULL DEFAULT 5,
  cost_per_unit NUMERIC(10, 2) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (restaurant_id, ingredient_id)
);

CREATE TABLE IF NOT EXISTS inventory_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_id UUID REFERENCES inventory(id) ON DELETE CASCADE,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('restock', 'usage', 'waste', 'adjustment')),
  quantity NUMERIC(10, 2) NOT NULL,
  notes TEXT,
  performed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 13. STAFF ASSIGNMENTS & AUDIT LOGS
-- ==========================================
CREATE TABLE IF NOT EXISTS staff_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  table_id UUID REFERENCES tables(id) ON DELETE CASCADE,
  shift_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}',
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- 14. HELPER FUNCTIONS & RLS
-- ==========================================
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT r.name
  FROM profiles p
  JOIN roles r ON p.role_id = r.id
  WHERE p.id = auth.uid()
  LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Enable RLS on all tables
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE allergens ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_allergens ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read policies for menu, categories, allergens, tables, restaurant info
CREATE POLICY "Public read restaurants" ON restaurants FOR SELECT USING (true);
CREATE POLICY "Public read restaurant_settings" ON restaurant_settings FOR SELECT USING (true);
CREATE POLICY "Public read menu_categories" ON menu_categories FOR SELECT USING (true);
CREATE POLICY "Public read menu_items" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Public read ingredients" ON ingredients FOR SELECT USING (true);
CREATE POLICY "Public read food_ingredients" ON food_ingredients FOR SELECT USING (true);
CREATE POLICY "Public read allergens" ON allergens FOR SELECT USING (true);
CREATE POLICY "Public read food_allergens" ON food_allergens FOR SELECT USING (true);
CREATE POLICY "Public read tables" ON tables FOR SELECT USING (true);
CREATE POLICY "Public read roles" ON roles FOR SELECT USING (true);

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id OR get_user_role() IN ('super_admin', 'restaurant_owner'));
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id OR get_user_role() = 'super_admin');
CREATE POLICY "Super admin and owner manage profiles" ON profiles FOR ALL USING (get_user_role() IN ('super_admin', 'restaurant_owner'));

-- Orders policies (Customers see own orders or guest orders; staff see restaurant orders)
CREATE POLICY "Read orders" ON orders FOR SELECT USING (
  customer_id = auth.uid()
  OR guest_session_token IS NOT NULL
  OR get_user_role() IN ('super_admin', 'restaurant_owner', 'chef', 'waiter', 'delivery_staff')
);
CREATE POLICY "Create orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Staff update orders" ON orders FOR UPDATE USING (
  get_user_role() IN ('super_admin', 'restaurant_owner', 'chef', 'waiter', 'delivery_staff')
);

-- Order items & history
CREATE POLICY "Read order_items" ON order_items FOR SELECT USING (true);
CREATE POLICY "Insert order_items" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Read order_status_history" ON order_status_history FOR SELECT USING (true);
CREATE POLICY "Insert order_status_history" ON order_status_history FOR INSERT WITH CHECK (true);

-- Reservations
CREATE POLICY "Read reservations" ON reservations FOR SELECT USING (
  customer_id = auth.uid() OR get_user_role() IN ('super_admin', 'restaurant_owner', 'waiter')
);
CREATE POLICY "Create reservations" ON reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "Update reservations" ON reservations FOR UPDATE USING (
  customer_id = auth.uid() OR get_user_role() IN ('super_admin', 'restaurant_owner', 'waiter')
);

-- Notifications
CREATE POLICY "Read notifications" ON notifications FOR SELECT USING (
  recipient_id = auth.uid()
  OR target_role = get_user_role()
  OR get_user_role() = 'super_admin'
);
CREATE POLICY "Insert notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Update notifications" ON notifications FOR UPDATE USING (
  recipient_id = auth.uid() OR target_role = get_user_role() OR get_user_role() = 'super_admin'
);

-- Payments
CREATE POLICY "Read payments" ON payments FOR SELECT USING (
  get_user_role() IN ('super_admin', 'restaurant_owner', 'waiter')
  OR EXISTS (SELECT 1 FROM orders WHERE orders.id = payments.order_id AND orders.customer_id = auth.uid())
);
CREATE POLICY "Insert payments" ON payments FOR INSERT WITH CHECK (true);
CREATE POLICY "Verify payments" ON payments FOR UPDATE USING (
  get_user_role() IN ('super_admin', 'restaurant_owner')
);

-- Delivery orders
CREATE POLICY "Read delivery_orders" ON delivery_orders FOR SELECT USING (
  delivery_staff_id = auth.uid()
  OR get_user_role() IN ('super_admin', 'restaurant_owner', 'waiter')
  OR EXISTS (SELECT 1 FROM orders WHERE orders.id = delivery_orders.order_id AND orders.customer_id = auth.uid())
);
CREATE POLICY "Insert delivery_orders" ON delivery_orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Update delivery_orders" ON delivery_orders FOR UPDATE USING (
  delivery_staff_id = auth.uid() OR get_user_role() IN ('super_admin', 'restaurant_owner')
);

-- Super Admin & Owner full access to management tables
CREATE POLICY "Admin manage menu_items" ON menu_items FOR ALL USING (get_user_role() IN ('super_admin', 'restaurant_owner', 'chef'));
CREATE POLICY "Admin manage ingredients" ON ingredients FOR ALL USING (get_user_role() IN ('super_admin', 'restaurant_owner', 'chef'));
CREATE POLICY "Admin manage inventory" ON inventory FOR ALL USING (get_user_role() IN ('super_admin', 'restaurant_owner', 'chef'));
CREATE POLICY "Admin manage audit_logs" ON audit_logs FOR ALL USING (get_user_role() = 'super_admin');
