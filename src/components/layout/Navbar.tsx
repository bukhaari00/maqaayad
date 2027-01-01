"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  UtensilsCrossed,
  ShoppingBag,
  Globe,
  Sun,
  Moon,
  Menu,
  X,
  LayoutDashboard,
  Calendar,
  Truck,
  Activity,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getTranslations } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, theme, toggleTheme, cart, activeTableNumber } =
    useAppStore();
  const t = getTranslations(language);
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navLinks = [
    { href: "/", label: t.nav.home, icon: UtensilsCrossed },
    { href: "/menu", label: t.nav.menu, icon: UtensilsCrossed },
    { href: "/reservations", label: t.nav.reservations, icon: Calendar },
    { href: "/track", label: t.nav.trackOrder, icon: Activity },
    { href: "/delivery", label: t.nav.delivery, icon: Truck },
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b backdrop-blur-md transition-colors",
        theme === "dark"
          ? "border-zinc-800 bg-zinc-950/85 text-zinc-100"
          : "border-zinc-200 bg-white/85 text-zinc-900"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-zinc-950 shadow-sm">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight leading-none">
                {t.brand}
              </span>
              <span className="text-[10px] text-amber-500 font-medium tracking-wider uppercase">
                {activeTableNumber ? `Table ${activeTableNumber}` : t.brandTagline}
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-amber-500/15 text-amber-500"
                    : theme === "dark"
                    ? "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLanguage(language === "en" ? "so" : "en")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors",
              theme === "dark"
                ? "border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-200"
                : "border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800"
            )}
            aria-label="Switch language"
          >
            <Globe className="h-3.5 w-3.5 text-amber-500" />
            {language === "en" ? "SO" : "EN"}
          </button>

          <button
            onClick={toggleTheme}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
              theme === "dark"
                ? "border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-200"
                : "border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800"
            )}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-zinc-700" />
            )}
          </button>

          <Link
            href="/menu?cart=open"
            className="relative flex h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-sm font-semibold text-zinc-950 hover:bg-amber-400 transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-950 px-1.5 text-[11px] font-bold text-amber-400">
                {totalItems}
              </span>
            )}
          </Link>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-zinc-800"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={cn(
            "md:hidden border-t px-4 py-3 space-y-1",
            theme === "dark"
              ? "border-zinc-800 bg-zinc-950"
              : "border-zinc-200 bg-white"
          )}
        >
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-amber-500/10 hover:text-amber-500"
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
