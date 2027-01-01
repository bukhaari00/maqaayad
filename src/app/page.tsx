"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  UtensilsCrossed,
  QrCode,
  ShieldAlert,
  CalendarCheck,
  Truck,
  ArrowRight,
  Sparkles,
  Clock,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getTranslations } from "@/lib/i18n/translations";
import { Food3DViewer } from "@/components/3d/Food3DViewer";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const { language, theme } = useAppStore();
  const t = getTranslations(language);

  const features = [
    {
      icon: QrCode,
      title: language === "so" ? "Dalabka QR Code" : "QR Table Ordering",
      desc:
        language === "so"
          ? "Sawir QR-ka miiskaaga si aad u dalbato adigoon akoon samayn."
          : "Scan your table QR code to browse and order instantly without an account.",
    },
    {
      icon: ShieldAlert,
      title: language === "so" ? "Digniinta Xasaasiyadda" : "Smart Allergy Engine",
      desc:
        language === "so"
          ? "Ogow waxyaabaha cuntada ku jira iyo digniinaha xasaasiyadda ka hor dalabka."
          : "Automatic allergen detection and drink pairing recommendations before checkout.",
    },
    {
      icon: Clock,
      title: language === "so" ? "La Socodka Tooska ah" : "Live Order Tracking",
      desc:
        language === "so"
          ? "La soco marxaladaha cuntadaada laga bilaabo diyaarinta ilaa miiska."
          : "Real-time 8-stage kitchen workflow updates from order received to served.",
    },
    {
      icon: CalendarCheck,
      title: language === "so" ? "Ballansashada Miiska" : "Table Reservations",
      desc:
        language === "so"
          ? "Dooro taariikhda, waqtiga, iyo miiska aad rabto adigoo jooga gurigaaga."
          : "Book indoor, outdoor, or VIP tables remotely with overlap prevention.",
    },
  ];

  return (
    <div
      className={cn(
        "min-h-screen transition-colors",
        theme === "dark" ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"
      )}
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-800/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-500">
              <Sparkles className="h-3.5 w-3.5" />
              {language === "so"
                ? "Nidaamka Maamulka Maqaayadda Casriga ah"
                : "Next-Gen Smart Restaurant Experience"}
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              {language === "so" ? (
                <>
                  Cunto Tayaysan &{" "}
                  <span className="text-amber-500">Adeeg Casri ah</span>
                </>
              ) : (
                <>
                  Authentic Dining,{" "}
                  <span className="text-amber-500">Smartly Managed</span>
                </>
              )}
            </h1>

            <p
              className={cn(
                "max-w-xl text-base sm:text-lg",
                theme === "dark" ? "text-zinc-400" : "text-zinc-600"
              )}
            >
              {language === "so"
                ? "Ku dalbo QR Code, eeg maaddooyinka iyo digniinaha xasaasiyadda, ballanso miis, oo si toos ah ula soco dalabkaaga."
                : "Explore interactive 3D dishes, scan table QR codes, check real-time allergen warnings, book tables, and track your order live."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-all"
              >
                <UtensilsCrossed className="h-4 w-4" />
                {t.nav.menu}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/reservations"
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-6 py-3.5 text-sm font-semibold transition-all",
                  theme === "dark"
                    ? "border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-100"
                    : "border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900"
                )}
              >
                <CalendarCheck className="h-4 w-4 text-amber-500" />
                {t.nav.reservations}
              </Link>
              <Link
                href="/delivery"
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-all",
                  theme === "dark"
                    ? "border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-100"
                    : "border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900"
                )}
              >
                <Truck className="h-4 w-4 text-amber-500" />
                {t.nav.delivery}
              </Link>
            </div>
          </motion.div>

          {/* 3D Dish Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className={cn(
              "relative rounded-3xl border p-6",
              theme === "dark"
                ? "border-zinc-800 bg-zinc-900/60"
                : "border-zinc-200 bg-white shadow-xl"
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">
                {language === "so" ? "Muqaal 3D ah" : "Interactive 3D Dish"}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                {language === "so" ? "Diyaar" : "Available"}
              </span>
            </div>
            <Food3DViewer
              modelType="platter"
              imageUrl="/images/bariis.jpg"
              className="h-64 sm:h-72 w-full"
            />
            <div className="mt-2 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">
                  {language === "so"
                    ? "Bariis Iskukaris iyo Hilib Ari"
                    : "Bariis Iskukaris & Roasted Lamb"}
                </h3>
                <p className="text-xs text-zinc-400">
                  {language === "so"
                    ? "Jiid si aad u wareejiso 3D"
                    : "Drag to rotate 3D presentation"}
                </p>
              </div>
              <span className="text-xl font-extrabold text-amber-500">$16.50</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className={cn(
                  "rounded-2xl border p-6 transition-all hover:border-amber-500/40",
                  theme === "dark"
                    ? "border-zinc-800 bg-zinc-900/50"
                    : "border-zinc-200 bg-white shadow-sm"
                )}
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 font-bold text-base">{feat.title}</h3>
                <p
                  className={cn(
                    "text-sm leading-relaxed",
                    theme === "dark" ? "text-zinc-400" : "text-zinc-600"
                  )}
                >
                  {feat.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
