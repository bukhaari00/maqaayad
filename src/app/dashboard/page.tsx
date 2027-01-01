"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import {
  Shield,
  Store,
  ChefHat,
  BellRing,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  QrCode,
  Users,
  DollarSign,
  Package,
  FileText,
  Clock,
  Lock,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getTranslations } from "@/lib/i18n/translations";
import {
  SAMPLE_ORDERS,
  SAMPLE_TABLES,
  SAMPLE_MENU_ITEMS,
  SAMPLE_NOTIFICATIONS,
} from "@/lib/data-service";
import { Order, OrderStatus, UserRole } from "@/types/database";
import { cn, formatCurrency } from "@/lib/utils";

const ROLE_TABS: { role: UserRole; icon: React.ElementType }[] = [
  { role: "super_admin", icon: Shield },
  { role: "restaurant_owner", icon: Store },
  { role: "chef", icon: ChefHat },
  { role: "waiter", icon: BellRing },
  { role: "delivery_staff", icon: Truck },
];

export default function DashboardPage() {
  const {
    language,
    theme,
    demoRole,
    setDemoRole,
    deliveryPricing,
    updateDeliveryPricing,
    foodModels,
    upsertFoodModel,
    removeFoodModel,
  } = useAppStore();
  const t = getTranslations(language);
  const activeRole: UserRole = demoRole || "restaurant_owner";

  // Interactive state for orders, owners, payments, QR codes
  const [orders, setOrders] = useState<Order[]>(SAMPLE_ORDERS);
  const [owners, setOwners] = useState([
    {
      id: "own-1",
      name: "Abdirahman Farah",
      email: "owner@maqaayad.so",
      status: "active" as "active" | "suspended" | "inactive",
    },
  ]);
  const [payments, setPayments] = useState([
    {
      id: "pay-1",
      orderId: "ord-1002",
      method: "evc_plus",
      amount: 26.5,
      reference: "EVC-984321",
      phone: "+252 61 555 1234",
      status: "pending_verification" as "pending_verification" | "verified" | "rejected",
    },
  ]);
  const [qrDataUrls, setQrDataUrls] = useState<Record<string, string>>({});
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);

  useEffect(() => {
    // Generate real QR codes for all restaurant tables
    SAMPLE_TABLES.forEach(async (table) => {
      const url = `${window.location.origin}/menu?table=${table.qr_code_token}`;
      const dataUrl = await QRCode.toDataURL(url, { width: 180, margin: 1 });
      setQrDataUrls((prev) => ({ ...prev, [table.id]: dataUrl }));
    });
  }, []);

  const updateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    if (nextStatus === "ready") {
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          type: "food_ready",
          title_en: `Order #${orderId} Ready`,
          title_so: `Dalabka #${orderId} waa Diyaar`,
          message_en: "Chef marked order as ready for service.",
          message_so: "Cunto kariyuhu wuxuu calaamadeeyay in dalabku diyaar yahay.",
          target_role: "waiter",
          is_read: false,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  return (
    <div
      className={cn(
        "min-h-screen px-4 py-8 sm:px-6",
        theme === "dark" ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"
      )}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header & Role Switcher */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t.nav.dashboard} — {t.roles[activeRole]}
            </h1>
            <p className="text-sm text-zinc-400">
              {language === "so"
                ? "Dooro doorkaaga si aad u aragto guddi-maamulka ku habboon."
                : "Role-based access control dashboard. Switch role to preview each portal."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {ROLE_TABS.map(({ role, icon: Icon }) => (
              <button
                key={role}
                onClick={() => setDemoRole(role)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                  activeRole === role
                    ? "border-amber-500 bg-amber-500 text-zinc-950"
                    : theme === "dark"
                    ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                    : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.roles[role]}
              </button>
            ))}
          </div>
        </div>

        {/* SUPER ADMIN VIEW */}
        {activeRole === "super_admin" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                  <span>{language === "so" ? "Milkiilayaasha" : "Restaurant Owners"}</span>
                  <Users className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-bold">{owners.length}</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                  <span>{language === "so" ? "Diiwaanka Hantidhawrka" : "Audit Logs (24h)"}</span>
                  <FileText className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-bold">142</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                  <span>{language === "so" ? "Xaaladda Nidaamka" : "System Health"}</span>
                  <Shield className="h-4 w-4 text-emerald-500" />
                </div>
                <p className="mt-2 text-2xl font-bold text-emerald-400">99.9%</p>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <h2 className="mb-4 text-lg font-bold">
                {language === "so" ? "Maamulka Milkiilayaasha" : "Restaurant Owner Accounts"}
              </h2>
              <div className="space-y-3">
                {owners.map((owner) => (
                  <div
                    key={owner.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
                  >
                    <div>
                      <p className="font-semibold">{owner.name}</p>
                      <p className="text-xs text-zinc-400">{owner.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          owner.status === "active"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-red-500/15 text-red-400"
                        )}
                      >
                        {owner.status}
                      </span>
                      <button
                        onClick={() =>
                          setOwners((prev) =>
                            prev.map((o) =>
                              o.id === owner.id
                                ? {
                                    ...o,
                                    status: o.status === "active" ? "suspended" : "active",
                                  }
                                : o
                            )
                          )
                        }
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-zinc-800"
                      >
                        {owner.status === "active" ? "Suspend" : "Restore"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* RESTAURANT OWNER VIEW */}
        {activeRole === "restaurant_owner" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>{language === "so" ? "Dakhliga Maanta" : "Today's Revenue"}</span>
                  <DollarSign className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-bold">{formatCurrency(1248.5)}</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>{language === "so" ? "Dalabaadka Firfircoon" : "Active Orders"}</span>
                  <Clock className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-bold">{orders.length}</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>{language === "so" ? "Alaabta Liiska" : "Menu Items"}</span>
                  <Package className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-bold">{SAMPLE_MENU_ITEMS.length}</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>{language === "so" ? "Xaddidaadda Maamulka" : "Super Admin Settings"}</span>
                  <Lock className="h-4 w-4 text-zinc-500" />
                </div>
                <p className="mt-2 text-xs text-zinc-500">Restricted to Super Admin</p>
              </div>
            </div>

            {/* Manual Payment Verification */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <h2 className="mb-4 text-lg font-bold">
                {language === "so"
                  ? "Xaqiijinta Lacag Bixinta (EVC Plus / Zaad / Sahal)"
                  : "Manual Mobile Money Payment Verification"}
              </h2>
              <div className="space-y-3">
                {payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
                  >
                    <div>
                      <p className="font-semibold">
                        Order #{pay.orderId} — {pay.method.toUpperCase()} ({formatCurrency(pay.amount)})
                      </p>
                      <p className="text-xs text-zinc-400">
                        Ref: {pay.reference} | Phone: {pay.phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          pay.status === "verified"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : pay.status === "rejected"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-amber-500/15 text-amber-400"
                        )}
                      >
                        {pay.status}
                      </span>
                      {pay.status === "pending_verification" && (
                        <>
                          <button
                            onClick={() =>
                              setPayments((prev) =>
                                prev.map((p) =>
                                  p.id === pay.id ? { ...p, status: "verified" } : p
                                )
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Verify
                          </button>
                          <button
                            onClick={() =>
                              setPayments((prev) =>
                                prev.map((p) =>
                                  p.id === pay.id ? { ...p, status: "rejected" } : p
                                )
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/30"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Pricing Settings */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-bold">
                  {language === "so"
                    ? "Dejinta Qiimaha Gaarsiinta"
                    : "Delivery Pricing Settings"}
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Rate / KM ($)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={deliveryPricing.ratePerKm}
                    onChange={(e) => updateDeliveryPricing({ ratePerKm: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Rate / Min ($)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={deliveryPricing.ratePerMinute}
                    onChange={(e) => updateDeliveryPricing({ ratePerMinute: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Min Fee ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={deliveryPricing.minFee}
                    onChange={(e) => updateDeliveryPricing({ minFee: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Max Fee ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={deliveryPricing.maxFee}
                    onChange={(e) => updateDeliveryPricing({ maxFee: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Free Dist (KM)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={deliveryPricing.freeDeliveryDistanceKm}
                    onChange={(e) => updateDeliveryPricing({ freeDeliveryDistanceKm: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Avg Speed (KM/H)</label>
                  <input
                    type="number"
                    step="1"
                    value={deliveryPricing.averageSpeedKmh}
                    onChange={(e) => updateDeliveryPricing({ averageSpeedKmh: Number(e.target.value) })}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* 3D Food & AR Management */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {language === "so"
                    ? "Maamulka 3D & AR-ka Cuntada"
                    : "3D Food & AR Management"}
                </h2>
                <span className="text-xs text-zinc-400">
                  Supports .glb / .gltf for WebXR, Scene Viewer & Quick Look
                </span>
              </div>
              <div className="space-y-3">
                {SAMPLE_MENU_ITEMS.map((item) => {
                  const cfg = foodModels[item.id] || {
                    menuItemId: item.id,
                    glbUrl: item.glb_model_url || "",
                    scale: item.model_scale || 1,
                    arEnabled: item.ar_enabled ?? true,
                  };
                  return (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 md:grid-cols-12 md:items-center"
                    >
                      <div className="md:col-span-4">
                        <p className="font-semibold text-sm">
                          {language === "so" ? item.name_so : item.name_en}
                        </p>
                        <p className="text-xs text-zinc-400">
                          Type: {item.model_3d_type}
                        </p>
                      </div>
                      <div className="md:col-span-4">
                        <input
                          type="text"
                          placeholder="/models/dish.glb or https://..."
                          value={cfg.glbUrl}
                          onChange={(e) =>
                            upsertFoodModel({ ...cfg, glbUrl: e.target.value })
                          }
                          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs"
                        />
                      </div>
                      <div className="md:col-span-2 flex items-center gap-2">
                        <label className="text-[11px] text-zinc-400">Scale</label>
                        <input
                          type="number"
                          step="0.1"
                          min="0.2"
                          max="3"
                          value={cfg.scale}
                          onChange={(e) =>
                            upsertFoodModel({ ...cfg, scale: Number(e.target.value) })
                          }
                          className="w-16 rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs"
                        />
                      </div>
                      <div className="md:col-span-2 flex items-center justify-end gap-2">
                        <button
                          onClick={() =>
                            upsertFoodModel({ ...cfg, arEnabled: !cfg.arEnabled })
                          }
                          className={cn(
                            "rounded-lg px-2.5 py-1 text-xs font-semibold",
                            cfg.arEnabled
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-zinc-800 text-zinc-400"
                          )}
                        >
                          {cfg.arEnabled ? "AR On" : "AR Off"}
                        </button>
                        {foodModels[item.id] && (
                          <button
                            onClick={() => removeFoodModel(item.id)}
                            className="rounded-lg bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-400"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Table QR Codes */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="mb-4 flex items-center gap-2">
                <QrCode className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-bold">
                  {language === "so" ? "QR Code-yada Miisaska" : "Table QR Code Management"}
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                {SAMPLE_TABLES.map((table) => (
                  <div
                    key={table.id}
                    className="flex flex-col items-center rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-center"
                  >
                    <span className="font-bold text-amber-500">{table.table_number}</span>
                    <span className="text-xs text-zinc-400 capitalize mb-3">
                      {table.location} ({table.capacity} seats)
                    </span>
                    {qrDataUrls[table.id] && (
                      <img
                        src={qrDataUrls[table.id]}
                        alt={`QR for ${table.table_number}`}
                        className="h-28 w-28 rounded-lg bg-white p-1"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CHEF VIEW */}
        {activeRole === "chef" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-lg">Order #{order.id}</span>
                  <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
                    {t.orderStatuses[order.status]}
                  </span>
                </div>
                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x{" "}
                        {language === "so" ? item.item_name_so : item.item_name_en}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-400">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Allergy check acknowledged by customer</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {(["preparing", "cooking", "quality_checking", "ready"] as OrderStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => updateOrderStatus(order.id, st)}
                        className={cn(
                          "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                          order.status === st
                            ? "bg-amber-500 text-zinc-950"
                            : "border border-zinc-700 hover:bg-zinc-800"
                        )}
                      >
                        {t.orderStatuses[st]}
                      </button>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* WAITER VIEW */}
        {activeRole === "waiter" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <h2 className="mb-4 text-lg font-bold">
                {language === "so" ? "Ogeysiisyada & Codsiyada" : "Live Notifications & Requests"}
              </h2>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
                  >
                    <p className="font-semibold text-sm">
                      {language === "so" ? n.title_so : n.title_en}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {language === "so" ? n.message_so : n.message_en}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <h2 className="mb-4 text-lg font-bold">
                {language === "so" ? "Miisaska" : "Table Service Status"}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {SAMPLE_TABLES.map((tb) => (
                  <div
                    key={tb.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3"
                  >
                    <p className="font-bold text-amber-500">{tb.table_number}</p>
                    <p className="text-xs text-zinc-400 capitalize">{tb.status}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* DELIVERY STAFF VIEW */}
        {activeRole === "delivery_staff" && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
            <h2 className="text-lg font-bold">
              {language === "so" ? "Dalabaadka Gaarsiinta" : "Assigned Deliveries"}
            </h2>
            {orders
              .filter((o) => o.order_type === "delivery")
              .map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4"
                >
                  <div>
                    <p className="font-bold">Order #{order.id}</p>
                    <p className="text-xs text-zinc-400">
                      Address: Hodan District, Mogadishu | Phone: +252 61 555 1234
                    </p>
                  </div>
                  <button
                    onClick={() => updateOrderStatus(order.id, "completed")}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
                  >
                    Mark Delivered
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
