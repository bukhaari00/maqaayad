import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Language, MenuItem, UserRole } from "@/types/database";
import {
  DEFAULT_DELIVERY_PRICING,
  DeliveryPricingConfig,
} from "@/lib/delivery-calculator";

export interface FoodModelConfig {
  menuItemId: string;
  glbUrl: string;
  scale: number;
  arEnabled: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
}

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  activeTableToken: string | null;
  activeTableNumber: string | null;
  setActiveTable: (token: string | null, tableNumber: string | null) => void;
  cart: CartItem[];
  addToCart: (item: MenuItem, quantity?: number, instructions?: string) => void;
  removeFromCart: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  customerAllergies: string[];
  setCustomerAllergies: (allergies: string[]) => void;
  dietaryRestrictions: string[];
  setDietaryRestrictions: (restrictions: string[]) => void;
  demoRole: UserRole | null;
  setDemoRole: (role: UserRole | null) => void;
  deliveryPricing: DeliveryPricingConfig;
  updateDeliveryPricing: (patch: Partial<DeliveryPricingConfig>) => void;
  foodModels: Record<string, FoodModelConfig>;
  upsertFoodModel: (config: FoodModelConfig) => void;
  removeFoodModel: (menuItemId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: "en",
      setLanguage: (language) => set({ language }),
      theme: "light",
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      activeTableToken: null,
      activeTableNumber: null,
      setActiveTable: (activeTableToken, activeTableNumber) =>
        set({ activeTableToken, activeTableNumber }),
      cart: [],
      addToCart: (menuItem, quantity = 1, specialInstructions) =>
        set((state) => {
          const existing = state.cart.find(
            (c) => c.menuItem.id === menuItem.id
          );
          if (existing) {
            return {
              cart: state.cart.map((c) =>
                c.menuItem.id === menuItem.id
                  ? { ...c, quantity: c.quantity + quantity }
                  : c
              ),
            };
          }
          return {
            cart: [...state.cart, { menuItem, quantity, specialInstructions }],
          };
        }),
      removeFromCart: (menuItemId) =>
        set((state) => ({
          cart: state.cart.filter((c) => c.menuItem.id !== menuItemId),
        })),
      updateQuantity: (menuItemId, quantity) =>
        set((state) => ({
          cart:
            quantity <= 0
              ? state.cart.filter((c) => c.menuItem.id !== menuItemId)
              : state.cart.map((c) =>
                  c.menuItem.id === menuItemId ? { ...c, quantity } : c
                ),
        })),
      clearCart: () => set({ cart: [] }),
      customerAllergies: [],
      setCustomerAllergies: (customerAllergies) => set({ customerAllergies }),
      dietaryRestrictions: [],
      setDietaryRestrictions: (dietaryRestrictions) =>
        set({ dietaryRestrictions }),
      demoRole: null,
      setDemoRole: (demoRole) => set({ demoRole }),
      deliveryPricing: DEFAULT_DELIVERY_PRICING,
      updateDeliveryPricing: (patch) =>
        set((state) => ({
          deliveryPricing: { ...state.deliveryPricing, ...patch },
        })),
      foodModels: {},
      upsertFoodModel: (config) =>
        set((state) => ({
          foodModels: { ...state.foodModels, [config.menuItemId]: config },
        })),
      removeFoodModel: (menuItemId) =>
        set((state) => {
          const next = { ...state.foodModels };
          delete next[menuItemId];
          return { foodModels: next };
        }),
    }),
    {
      name: "maqaayad-app-storage",
    }
  )
);
