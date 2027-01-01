"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Clock, Users, CheckCircle2, XCircle } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getTranslations } from "@/lib/i18n/translations";
import { SAMPLE_RESERVATIONS, SAMPLE_TABLES } from "@/lib/data-service";
import { Reservation } from "@/types/database";
import { cn } from "@/lib/utils";

export default function ReservationsPage() {
  const { language, theme } = useAppStore();
  const t = getTranslations(language);

  const [reservations, setReservations] = useState<Reservation[]>(SAMPLE_RESERVATIONS);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  useEffect(() => {
    setDate(new Date().toISOString().split("T")[0]);
  }, []);
  const [time, setTime] = useState("19:30");
  const [guests, setGuests] = useState(2);
  const [tableId, setTableId] = useState(SAMPLE_TABLES[0].id);
  const [seating, setSeating] = useState<"indoor" | "outdoor" | "vip">("indoor");
  const [requests, setRequests] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Prevent overlapping reservations
    const overlap = reservations.some(
      (r) =>
        r.table_id === tableId &&
        r.reservation_date === date &&
        r.reservation_time === time &&
        r.status !== "cancelled"
    );
    if (overlap) {
      setError(t.errors.overlappingReservation);
      return;
    }

    const table = SAMPLE_TABLES.find((tb) => tb.id === tableId);
    const newRes: Reservation = {
      id: `res-${Date.now()}`,
      table_id: tableId,
      table_number: table?.table_number,
      customer_name: name,
      customer_phone: phone,
      reservation_date: date,
      reservation_time: time,
      guest_count: guests,
      seating_preference: seating,
      special_requests: requests,
      status: "confirmed",
      created_at: new Date().toISOString(),
    };
    setReservations([newRes, ...reservations]);
    setSuccess(true);
    setName("");
    setPhone("");
    setRequests("");
  };

  return (
    <div
      className={cn(
        "min-h-screen px-4 py-8 sm:px-6",
        theme === "dark" ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"
      )}
    >
      <div className="mx-auto max-w-5xl grid grid-cols-1 gap-8 md:grid-cols-2">
        <form
          onSubmit={handleBook}
          className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4"
        >
          <h1 className="text-2xl font-extrabold">{t.nav.reservations}</h1>
          {error && (
            <div className="rounded-lg bg-red-500/15 p-3 text-xs text-red-400">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-lg bg-emerald-500/15 p-3 text-xs text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {language === "so" ? "Ballantaada waa la xaqiijiyay!" : "Reservation confirmed!"}
            </div>
          )}

          <input
            required
            placeholder={language === "so" ? "Magacaaga oo buuxa" : "Full Name"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder={language === "so" ? "Lambarka Telefoonka" : "Phone Number"}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm"
            />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min={1}
              max={12}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm"
            />
            <select
              value={seating}
              onChange={(e) => setSeating(e.target.value as "indoor" | "outdoor" | "vip")}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm"
            >
              <option value="indoor">Indoor</option>
              <option value="outdoor">Outdoor</option>
              <option value="vip">VIP</option>
            </select>
          </div>

          <select
            value={tableId}
            onChange={(e) => setTableId(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm"
          >
            {SAMPLE_TABLES.map((tb) => (
              <option key={tb.id} value={tb.id}>
                {tb.table_number} — {tb.location.toUpperCase()} ({tb.capacity} seats)
              </option>
            ))}
          </select>

          <textarea
            placeholder={language === "so" ? "Codsi gaar ah..." : "Special requests..."}
            value={requests}
            onChange={(e) => setRequests(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm"
            rows={2}
          />

          <button
            type="submit"
            className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400"
          >
            {t.common.confirm}
          </button>
        </form>

        {/* Existing Reservations */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold">
            {language === "so" ? "Ballamahaaga" : "Your Reservations"}
          </h2>
          {reservations.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-500">
                  {res.table_number} ({res.seating_preference.toUpperCase()})
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                  {t.bookingStatuses[res.status]}
                </span>
              </div>
              <p className="text-sm font-medium">{res.customer_name}</p>
              <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> {res.reservation_date}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {res.reservation_time}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {res.guest_count}
                </span>
              </div>
              {res.status !== "cancelled" && (
                <button
                  onClick={() =>
                    setReservations((prev) =>
                      prev.map((r) =>
                        r.id === res.id ? { ...r, status: "cancelled" } : r
                      )
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs text-red-400 hover:underline pt-1"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  {t.common.cancel}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
