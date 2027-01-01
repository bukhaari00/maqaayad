"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  Clock,
  Flame,
  Plus,
  Minus,
  ShoppingBag,
  Sparkles,
  BellRing,
  X,
  CheckCircle2,
  Box,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getTranslations } from "@/lib/i18n/translations";
import { SAMPLE_MENU_ITEMS, SAMPLE_TABLES } from "@/lib/data-service";
import { evaluateMenuItemForCustomer } from "@/lib/allergy-engine";
import { MenuItem } from "@/types/database";
import { Food3DViewer } from "@/components/3d/Food3DViewer";
import { cn, formatCurrency } from "@/lib/utils";

const ALLERGY_OPTIONS = [
  { code: "peanuts", label_en: "Peanuts", label_so: "Lawska" },
  { code: "dairy", label_en: "Dairy / Milk", label_so: "Caano" },
  { code: "gluten", label_en: "Gluten / Wheat", label_so: "Qamadi / Gluten" },
  { code: "shellfish", label_en: "Shellfish", label_so: "Kalluunka Qolofka" },
];

function MenuContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    language,
    theme,
    cart,
    addToCart,
    updateQuantity,
    clearCart,
    customerAllergies,
    setCustomerAllergies,
    activeTableNumber,
    setActiveTable,
  } = useAppStore();
  const t = getTranslations(language);

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [show3D, setShow3D] = useState(false);
  const [allergyAck, setAllergyAck] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    const token = searchParams.get("table");
    if (token) {
      const found = SAMPLE_TABLES.find((tb) => tb.qr_code_token === token);
      if (found) {
        setActiveTable(token, found.table_number);
      }
    }
  }, [searchParams, setActiveTable]);

  const toggleAllergy = (code: string) => {
    if (customerAllergies.includes(code)) {
      setCustomerAllergies(customerAllergies.filter((a) => a !== code));
    } else {
      setCustomerAllergies([...customerAllergies, code]);
    }
  };

  const subtotal = cart.reduce(
    (sum, c) => sum + c.menuItem.price * c.quantity,
    0
  );

  const handleCheckout = () => {
    if (!allergyAck) return;
    setOrderPlaced(true);
    clearCart();
    setTimeout(() => {
      router.push("/track");
    }, 1200);
  };

  return (
    <div
      className={cn(
        "min-h-screen px-4 py-8 sm:px-6",
        theme === "dark" ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"
      )}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Top Bar: Table QR Status & Call Waiter */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div>
            <h1 className="text-2xl font-extrabold">{t.nav.menu}</h1>
            <p className="text-sm text-zinc-400">
              {activeTableNumber
                ? `QR Active: Table ${activeTableNumber}`
                : language === "so"
                ? "Dooro cuntadaada oo eeg maaddooyinka."
                : "Browse dishes, inspect ingredients, and order directly."}
            </p>
          </div>
          <button
            onClick={() => {
              setWaiterCalled(true);
              setTimeout(() => setWaiterCalled(false), 3000);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-400 hover:bg-amber-500/20"
          >
            <BellRing className="h-4 w-4" />
            {waiterCalled ? t.common.assistanceSent : t.common.callWaiter}
          </button>
        </div>

        {/* Allergy & Dietary Selector */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="h-5 w-5 text-amber-500" />
            <h2 className="font-bold text-base">{t.allergy.title}</h2>
          </div>
          <p className="text-xs text-zinc-400 mb-3">{t.allergy.subtitle}</p>
          <div className="flex flex-wrap gap-2">
            {ALLERGY_OPTIONS.map((opt) => {
              const active = customerAllergies.includes(opt.code);
              return (
                <button
                  key={opt.code}
                  onClick={() => toggleAllergy(opt.code)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                    active
                      ? "border-red-500 bg-red-500/20 text-red-400"
                      : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                  )}
                >
                  {language === "so" ? opt.label_so : opt.label_en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Grid: Menu + Cart */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {SAMPLE_MENU_ITEMS.map((item) => {
              const evalResult = evaluateMenuItemForCustomer(
                item,
                customerAllergies,
                [],
                language
              );
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -3 }}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/60 overflow-hidden"
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden bg-zinc-800">
                      <img
                        src={item.image_url}
                        alt={language === "so" ? item.name_so : item.name_en}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 right-3 rounded-full bg-zinc-950/80 px-2.5 py-1 text-xs font-bold text-amber-400">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-base">
                          {language === "so" ? item.name_so : item.name_en}
                        </h3>
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2">
                        {language === "so" ? item.description_so : item.description_en}
                      </p>

                      <div className="flex items-center gap-3 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-amber-500" />
                          {item.cooking_time_minutes}m
                        </span>
                        {item.is_spicy && (
                          <span className="inline-flex items-center gap-1 text-red-400">
                            <Flame className="h-3.5 w-3.5" />
                            Spicy
                          </span>
                        )}
                      </div>

                      {evalResult.warnings.length > 0 && (
                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-400">
                          {evalResult.warnings[0].message}
                        </div>
                      )}

                      {evalResult.drinkRecommendations.length > 0 && (
                        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-300 flex items-start gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span>{evalResult.drinkRecommendations[0]}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-zinc-800 p-4">
                    <button
                      onClick={() => {
                        setSelectedItem(item);
                        setShow3D(false);
                      }}
                      className="flex-1 rounded-xl border border-zinc-700 py-2 text-xs font-semibold hover:bg-zinc-800"
                    >
                      {t.common.viewDetails}
                    </button>
                    <button
                      onClick={() => addToCart(item, 1)}
                      className="flex-1 rounded-xl bg-amber-500 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                    >
                      {t.common.addToCart}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Cart & Checkout */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 h-fit space-y-5">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-bold">{t.nav.cart}</h2>
            </div>

            {cart.length === 0 ? (
              <p className="text-sm text-zinc-400">{t.common.noData}</p>
            ) : (
              <>
                <div className="space-y-3">
                  {cart.map((c) => (
                    <div
                      key={c.menuItem.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {language === "so" ? c.menuItem.name_so : c.menuItem.name_en}
                        </p>
                        <p className="text-xs text-amber-500">
                          {formatCurrency(c.menuItem.price * c.quantity)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateQuantity(c.menuItem.id, c.quantity - 1)}
                          className="rounded-lg border border-zinc-700 p-1 hover:bg-zinc-800"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold">
                          {c.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(c.menuItem.id, c.quantity + 1)}
                          className="rounded-lg border border-zinc-700 p-1 hover:bg-zinc-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-zinc-800 pt-4 space-y-3">
                  <div className="flex justify-between text-sm font-bold">
                    <span>{t.common.total}</span>
                    <span className="text-amber-500">{formatCurrency(subtotal)}</span>
                  </div>

                  <p className="text-[11px] text-zinc-400">{t.allergy.disclaimer}</p>

                  <label className="flex items-start gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allergyAck}
                      onChange={(e) => setAllergyAck(e.target.checked)}
                      className="mt-0.5 rounded border-zinc-700"
                    />
                    <span>{t.allergy.acknowledge}</span>
                  </label>

                  <button
                    disabled={!allergyAck}
                    onClick={handleCheckout}
                    className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400 disabled:opacity-40"
                  >
                    {orderPlaced ? "Order Sent!" : t.common.confirm}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Dish Details Modal with 3D Toggle & Ingredients */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-zinc-800 bg-zinc-900 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {language === "so" ? selectedItem.name_so : selectedItem.name_en}
              </h2>
              <button
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-1.5 hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShow3D(!show3D)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400"
              >
                <Box className="h-4 w-4" />
                {show3D ? "Show Photo" : "View in 3D"}
              </button>
            </div>

            {show3D ? (
              <Food3DViewer
                modelType={selectedItem.model_3d_type}
                imageUrl={selectedItem.image_url}
                className="h-60 w-full rounded-2xl bg-zinc-950"
              />
            ) : (
              <img
                src={selectedItem.image_url}
                alt={selectedItem.name_en}
                className="h-56 w-full rounded-2xl object-cover"
              />
            )}

            <div>
              <h3 className="font-bold text-sm mb-2">
                {language === "so" ? "Maaddooyinka" : "Ingredients & Quantities"}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {selectedItem.ingredients.map((ing) => (
                  <div
                    key={ing.id}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs flex justify-between"
                  >
                    <span>{language === "so" ? ing.name_so : ing.name_en}</span>
                    <span className="text-zinc-400">
                      {ing.quantity} {ing.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-sm mb-2">
                {language === "so" ? "Habka Diyaarinta" : "Preparation Steps"}
              </h3>
              <ol className="list-decimal list-inside space-y-1 text-xs text-zinc-300">
                {(language === "so"
                  ? selectedItem.preparation_steps_so
                  : selectedItem.preparation_steps_en
                ).map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-zinc-400">Loading menu...</div>}>
      <MenuContent />
    </Suspense>
  );
}
