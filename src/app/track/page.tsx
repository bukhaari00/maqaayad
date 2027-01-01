"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Camera } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getTranslations } from "@/lib/i18n/translations";
import { SAMPLE_ORDERS, SAMPLE_MENU_ITEMS } from "@/lib/data-service";
import { OrderStatus } from "@/types/database";
import { ARFoodViewer } from "@/components/3d/ARFoodViewer";
import { cn, formatCurrency } from "@/lib/utils";

const WORKFLOW_STEPS: OrderStatus[] = [
  "order_received",
  "order_confirmed",
  "preparing",
  "cooking",
  "quality_checking",
  "ready",
  "served",
  "completed",
];

export default function TrackOrderPage() {
  const { language, theme, foodModels } = useAppStore();
  const t = getTranslations(language);
  const [order] = useState(SAMPLE_ORDERS[0]);
  const [arOpen, setArOpen] = useState(false);

  const currentIndex = WORKFLOW_STEPS.indexOf(order.status);
  const firstItem = order.items[0];
  const menuItem = SAMPLE_MENU_ITEMS.find((m) => m.id === firstItem?.menu_item_id);
  const modelConfig = menuItem ? foodModels[menuItem.id] : undefined;

  return (
    <div
      className={cn(
        "min-h-screen px-4 py-8 sm:px-6",
        theme === "dark" ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"
      )}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold">{t.nav.trackOrder}</h1>
              <p className="text-sm text-zinc-400">Order #{order.id}</p>
            </div>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-400">
              {t.orderStatuses[order.status]}
            </span>
          </div>

          {/* View Your Food in 3D / AR Button */}
          <button
            onClick={() => setArOpen(!arOpen)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-all"
          >
            <Camera className="h-4 w-4" />
            {arOpen
              ? language === "so"
                ? "Xir Muqaalka 3D / AR"
                : "Close 3D / AR Preview"
              : language === "so"
              ? "Ku Eeg Cuntadaada 3D / AR"
              : "View Your Food in 3D / AR"}
          </button>

          {arOpen && menuItem && (
            <ARFoodViewer
              itemName={language === "so" ? menuItem.name_so : menuItem.name_en}
              imageUrl={menuItem.image_url}
              glbUrl={modelConfig?.glbUrl || menuItem.glb_model_url}
              modelType={menuItem.model_3d_type}
              scale={modelConfig?.scale ?? 1}
              arEnabled={modelConfig?.arEnabled ?? true}
              onClose={() => setArOpen(false)}
            />
          )}

          <div className="space-y-4">
            {WORKFLOW_STEPS.map((step, idx) => {
              const done = idx <= currentIndex;
              return (
                <div key={step} className="flex items-center gap-3">
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Clock className="h-5 w-5 text-zinc-600 shrink-0" />
                  )}
                  <span
                    className={cn(
                      "text-sm font-medium",
                      done ? "text-zinc-100" : "text-zinc-500"
                    )}
                  >
                    {idx + 1}. {t.orderStatuses[step]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-zinc-800 pt-4 flex justify-between text-sm font-bold">
            <span>{t.common.total}</span>
            <span className="text-amber-500">{formatCurrency(order.total_amount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
