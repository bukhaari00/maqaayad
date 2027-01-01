-- Smart Restaurant Management System (Maqaayad)
-- Seed Data for Roles, Allergens, Default Restaurant, Tables, Categories, and Menu Items

-- 1. Roles
INSERT INTO roles (name, display_name_en, display_name_so, description) VALUES
  ('super_admin', 'Super Admin', 'Maamulaha Guud', 'Highest system privilege with full access'),
  ('restaurant_owner', 'Restaurant Owner', 'Milkiilaha Maqaayadda', 'Manages daily restaurant operations'),
  ('chef', 'Chef', 'Cunto Kariye', 'Manages kitchen orders, ingredients, and prep status'),
  ('waiter', 'Waiter', 'Adeegaha', 'Manages tables, service, and customer requests'),
  ('delivery_staff', 'Delivery Staff', 'Gaarsiiyaha', 'Handles delivery assignments and order drop-offs'),
  ('customer', 'Customer', 'Macmiil', 'Browses menu, places orders, and books tables')
ON CONFLICT (name) DO NOTHING;

-- 2. Allergens
INSERT INTO allergens (code, name_en, name_so, severity_level) VALUES
  ('peanuts', 'Peanuts', 'Lawska', 'high'),
  ('dairy', 'Dairy / Milk', 'Caano / Caanaha', 'high'),
  ('gluten', 'Gluten / Wheat', 'Qamadi / Gluten', 'medium'),
  ('shellfish', 'Shellfish', 'Kalluunka Qolofka leh', 'high'),
  ('eggs', 'Eggs', 'Ukun', 'medium'),
  ('soy', 'Soy', 'Soy', 'low')
ON CONFLICT (code) DO NOTHING;

-- 3. Default Restaurant
INSERT INTO restaurants (id, name, slug, description_en, description_so, phone, email, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Maqaayad Smart Kitchen', 'maqaayad-smart-restaurant',
   'Authentic Somali & International Fusion Dining with Smart Table & Delivery Experience.',
   'Maqaayad Casri ah oo bixisa cuntooyin Soomaali iyo caalami ah oo tayo sare leh.',
   '+252 61 500 0000', 'info@maqaayad.so', 'Maka Al-Mukarama Road, Mogadishu')
ON CONFLICT (slug) DO NOTHING;

-- 4. Restaurant Settings
INSERT INTO restaurant_settings (restaurant_id, default_language, currency, delivery_fee, evc_plus_number, zaad_number, sahal_number) VALUES
  ('11111111-1111-1111-1111-111111111111', 'en', 'USD', 2.50, '*712*615000000#', '*220*634000000#', '*880*907000000#')
ON CONFLICT (restaurant_id) DO NOTHING;

-- 5. Tables
INSERT INTO tables (restaurant_id, table_number, capacity, location, qr_code_token, status) VALUES
  ('11111111-1111-1111-1111-111111111111', 'T-01', 2, 'indoor', 'table-01-token', 'available'),
  ('11111111-1111-1111-1111-111111111111', 'T-02', 4, 'indoor', 'table-02-token', 'available'),
  ('11111111-1111-1111-1111-111111111111', 'T-03', 4, 'outdoor', 'table-03-token', 'available'),
  ('11111111-1111-1111-1111-111111111111', 'T-04', 6, 'vip', 'table-04-token', 'available'),
  ('11111111-1111-1111-1111-111111111111', 'T-05', 8, 'outdoor', 'table-05-token', 'available')
ON CONFLICT (restaurant_id, table_number) DO NOTHING;

-- 6. Menu Categories
INSERT INTO menu_categories (id, restaurant_id, name_en, name_so, sort_order) VALUES
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'Signature Somali Dishes', 'Cuntooyinka Soomaalida', 1),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'Grilled & Steaks', 'Hilibka la Dubay', 2),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111111', 'Fresh Drinks & Tea', 'Cabitaannada iyo Shaaha', 3),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111111', 'Desserts', 'Macaanka', 4)
ON CONFLICT DO NOTHING;
