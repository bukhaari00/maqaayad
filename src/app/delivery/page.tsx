"use client";

import React, { useState } from "react";
import { Truck, MapPin, Clock, Navigation, CheckCircle2, Wallet, Plus, Minus, UtensilsCrossed } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getTranslations } from "@/lib/i18n/translations";
import { SAMPLE_MENU_ITEMS } from "@/lib/data-service";
import {
  calculateHaversineDistanceKm,
  estimateTravelMinutes,
  calculateDeliveryFee,
} from "@/lib/delivery-calculator";
import { PaymentMethod } from "@/types/database";
import { cn, formatCurrency } from "@/lib/utils";

const DESTINATION_PRESETS = [
  { label: "KM4 / Maka Al-Mukarama (Close)", lat: 2.0385, lng: 45.3112 },
  { label: "Hodan District", lat: 2.0556, lng: 45.3025 },
  { label: "Medina / Wadajir", lat: 2.0221, lng: 45.2895 },
  { label: "Lido Beach / Abdiaziz", lat: 2.0498, lng: 45.3542 },
];

export default function DeliveryPage() {
  const { language, theme, cart, addToCart, updateQuantity, deliveryPricing } = useAppStore();
  const t = getTranslations(language);

  const [address, setAddress] = useState(DESTINATION_PRESETS[0].label);
  const [destLat, setDestLat] = useState(DESTINATION_PRESETS[0].lat);
  const [destLng, setDestLng] = useState(DESTINATION_PRESETS[0].lng);
  const [phone, setPhone] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [submitted, setSubmitted] = useState(false);

  const subtotal = cart.reduce((sum, c) => sum + c.menuItem.price * c.quantity, 0);

  const estimatedDistanceKm = calculateHaversineDistanceKm(
    deliveryPricing.restaurantLat,
    deliveryPricing.restaurantLng,
    destLat,
    destLng
  );
  const estimatedMinutes = estimateTravelMinutes(
    estimatedDistanceKm,
    deliveryPricing.averageSpeedKmh
  );
  const deliveryFee = calculateDeliveryFee(
    estimatedDistanceKm,
    estimatedMinutes,
    deliveryPricing
  );
  const totalAmount = Number((subtotal + deliveryFee).toFixed(2));

  const handlePresetChange = (idx: number) => {
    const preset = DESTINATION_PRESETS[idx];
    if (!preset) return;
    setAddress(preset.label);
    setDestLat(preset.lat);
    setDestLng(preset.lng);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className={cn(
        "min-h-screen px-4 py-8 sm:px-6",
        theme === "dark" ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"
      )}
    >
      <div className="mx-auto max-w-2xl">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-5"
        >
          <div className="flex items-center gap-2">
            <Truck className="h-6 w-6 text-amber-500" />
            <h1 className="text-2xl font-extrabold">{t.nav.delivery}</h1>
          </div>

          {submitted ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <CheckCircle2 className="h-5 w-5" />
                <span>
                  {language === "so"
                    ? "Dalabkaaga Gaarsiinta waa la xaqiijiyay!"
                    : "Delivery Order Placed!"}
                </span>
              </div>
              <p className="text-xs text-zinc-300">
                {language === "so"
                  ? `Wadarta guud: ${formatCurrency(totalAmount)} (${t.paymentMethods[paymentMethod]}). Waqtiga qiyaasta ah: ${estimatedMinutes} daqiiqo.`
                  : `Total Amount: ${formatCurrency(totalAmount)} (${t.paymentMethods[paymentMethod]}). Estimated arrival: ${estimatedMinutes} mins.`}
              </p>
              {paymentMethod !== "cash" && (
                <p className="text-[11px] text-amber-400">
                  {language === "so"
                    ? "Lacag bixinta mobilka waxaa gacanta ku xaqiijin doona shaqaalaha."
                    : "Mobile money payment will be verified manually by authorized staff."}
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Select Food Items Directly */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                  <UtensilsCrossed className="h-4 w-4 text-amber-500" />
                  {language === "so" ? "Dooro Cuntada aad Dalbanayso" : "Select Food Items"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SAMPLE_MENU_ITEMS.map((item) => {
                    const inCart = cart.find((c) => c.menuItem.id === item.id);
                    const qty = inCart ? inCart.quantity : 0;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">
                            {language === "so" ? item.name_so : item.name_en}
                          </p>
                          <p className="text-xs text-amber-500 font-semibold">
                            {formatCurrency(item.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {qty > 0 ? (
                            <>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, qty - 1)}
                                className="rounded-lg border border-zinc-700 p-1 hover:bg-zinc-800"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-5 text-center text-xs font-bold">{qty}</span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, qty + 1)}
                                className="rounded-lg border border-zinc-700 p-1 hover:bg-zinc-800"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addToCart(item, 1)}
                              className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-400 hover:bg-amber-500/25"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Restaurant & Destination Info */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-zinc-300">
                  <MapPin className="h-4 w-4 text-amber-500 shrink-0" />
                  <span>
                    <strong>{language === "so" ? "Maqaayadda:" : "Restaurant:"}</strong>{" "}
                    {deliveryPricing.restaurantName}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-zinc-300">
                  <Navigation className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>
                    <strong>{language === "so" ? "Qiyaasta Fogaanta:" : "Estimated Straight-Line Distance:"}</strong>{" "}
                    {estimatedDistanceKm} km
                  </span>
                </div>
                <div className="flex items-center gap-2 text-zinc-300">
                  <Clock className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>
                    <strong>{language === "so" ? "Waqtiga Qiyaasta ah:" : "Estimated Delivery Time:"}</strong>{" "}
                    ~{estimatedMinutes} mins
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  {language === "so" ? "Dooro Xaafadda / Goobta" : "Select Delivery Zone"}
                </label>
                <select
                  onChange={(e) => handlePresetChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm"
                >
                  {DESTINATION_PRESETS.map((p, i) => (
                    <option key={p.label} value={i}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <input
                required
                placeholder={language === "so" ? "Cinwaanka Gaarsiinta" : "Delivery Destination Address"}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm"
              />
              <input
                required
                placeholder={language === "so" ? "Lambarka Telefoonka" : "Phone Number (+252...)"}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm"
              />
              <textarea
                placeholder={
                  language === "so"
                    ? "Tilmaamaha gaarsiinta (ikhtiyaari)"
                    : "Delivery instructions (optional)"
                }
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm"
                rows={2}
              />

              {/* Complete Order Bill */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-2 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>{language === "so" ? "Wadarta Cuntada" : "Food Subtotal"}</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>{t.common.deliveryFee}</span>
                  <span>{formatCurrency(deliveryFee)}</span>
                </div>
                <div className="flex justify-between font-bold text-base border-t border-zinc-800 pt-2">
                  <span>{t.common.total}</span>
                  <span className="text-amber-500">{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-amber-500" />
                  {language === "so" ? "Habka Lacag Bixinta" : "Payment Method"}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(["cash", "evc_plus", "zaad", "sahal"] as PaymentMethod[]).map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={cn(
                        "rounded-xl border py-2.5 text-xs font-bold transition-all",
                        paymentMethod === m
                          ? "border-amber-500 bg-amber-500 text-zinc-950"
                          : "border-zinc-800 bg-zinc-950 text-zinc-300"
                      )}
                    >
                      {t.paymentMethods[m]}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400"
              >
                {t.common.confirm} — {formatCurrency(totalAmount)}
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
