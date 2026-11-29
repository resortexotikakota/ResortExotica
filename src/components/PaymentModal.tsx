"use client";

import React, { useState } from "react";
import { X, CreditCard, Smartphone, Building2, ShieldCheck, CheckCircle2 } from "lucide-react";

interface PaymentModalProps {
  bookingRef: string;
  totalAmount: number;
  depositAmount: number;
  onClose: () => void;
  onSuccess: (newDepositAmount: number, receiptId: string) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function PaymentModal({
  bookingRef,
  totalAmount,
  depositAmount,
  onClose,
  onSuccess,
}: PaymentModalProps) {
  const remaining = Math.max(0, totalAmount - depositAmount);
  const advanceSuggested = Math.min(remaining, Math.round(totalAmount * 0.25));

  const [option, setOption] = useState<"ADVANCE_25" | "FULL_100">(
    depositAmount > 0 ? "FULL_100" : "ADVANCE_25"
  );
  const [method, setMethod] = useState<"UPI" | "CARD" | "NETBANKING">("UPI");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoOrder, setDemoOrder] = useState<{
    orderId: string;
    amountInr: number;
  } | null>(null);

  const selectedAmount = option === "FULL_100" ? remaining : advanceSuggested;

  async function startPayment() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingRef, paymentOption: option }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start payment");

      if (data.mode === "RAZORPAY") {
        if (!window.Razorpay) {
          await new Promise<void>((resolve, reject) => {
            const s = document.createElement("script");
            s.src = "https://checkout.razorpay.com/v1/checkout.js";
            s.onload = () => resolve();
            s.onerror = () => reject(new Error("Failed to load Razorpay Checkout"));
            document.body.appendChild(s);
          });
        }

        const rzp = new window.Razorpay!({
          key: data.keyId,
          amount: data.amountPaise,
          currency: "INR",
          name: "Resort Exotika, Kota",
          description: `Room Booking ${bookingRef}`,
          order_id: data.orderId,
          prefill: {
            name: data.guestName,
            contact: data.guestPhone,
            email: data.guestEmail || undefined,
          },
          theme: { color: "#0f2e24" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const vRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                bookingRef,
                mode: "RAZORPAY",
                amountInr: data.amountInr,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const vData = await vRes.json();
            if (!vRes.ok) {
              setError(vData.error || "Verification failed");
              return;
            }
            onSuccess(vData.booking.depositAmount, vData.receiptId);
          },
        });
        rzp.open();
      } else {
        setDemoOrder({ orderId: data.orderId, amountInr: data.amountInr });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  }

  async function completeDemoPayment() {
    if (!demoOrder) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingRef,
          mode: "DEMO_GATEWAY",
          amountInr: demoOrder.amountInr,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      onSuccess(data.booking.depositAmount, data.receiptId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#0f2e24] px-6 py-4 text-[#fbf8f3]">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4a359]">
              Resort Exotika Pay · {bookingRef}
            </span>
            <h3 className="font-serif-display text-lg font-bold">Secure Room Payment</h3>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-white/15">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {!demoOrder ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                {depositAmount === 0 && (
                  <button
                    type="button"
                    onClick={() => setOption("ADVANCE_25")}
                    className={`rounded-2xl border p-3 text-left transition ${
                      option === "ADVANCE_25"
                        ? "border-[#0f2e24] bg-[#0f2e24] text-white"
                        : "border-stone-200 bg-[#fbf8f3]"
                    }`}
                  >
                    <div className="text-xs font-semibold opacity-80">25% Advance</div>
                    <div className="mt-1 text-lg font-bold">
                      ₹{advanceSuggested.toLocaleString("en-IN")}
                    </div>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOption("FULL_100")}
                  className={`rounded-2xl border p-3 text-left transition ${
                    depositAmount > 0 ? "col-span-2" : ""
                  } ${
                    option === "FULL_100"
                      ? "border-[#0f2e24] bg-[#0f2e24] text-white"
                      : "border-stone-200 bg-[#fbf8f3]"
                  }`}
                >
                  <div className="text-xs font-semibold opacity-80">
                    {depositAmount > 0 ? "Pay Remaining Balance" : "100% Full Payment"}
                  </div>
                  <div className="mt-1 text-lg font-bold">
                    ₹{remaining.toLocaleString("en-IN")}
                  </div>
                </button>
              </div>

              {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

              <button
                type="button"
                disabled={loading || selectedAmount <= 0}
                onClick={startPayment}
                className="w-full rounded-xl bg-[#d4a359] py-3 text-sm font-bold text-[#0f2e24] transition hover:bg-[#e3b56b] disabled:opacity-50"
              >
                {loading ? "Initializing Gateway…" : `Proceed to Pay ₹${selectedAmount.toLocaleString("en-IN")}`}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#545b56]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0f2e24]" /> Supports UPI, Cards &amp; NetBanking (Razorpay Ready)
              </p>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Test Gateway Mode (add <code>RAZORPAY_KEY_ID</code> in <code>.env</code> for live Razorpay).
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "UPI" as const, label: "UPI / QR", icon: Smartphone },
                  { id: "CARD" as const, label: "Card", icon: CreditCard },
                  { id: "NETBANKING" as const, label: "NetBank", icon: Building2 },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMethod(id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-bold ${
                      method === id
                        ? "border-[#0f2e24] bg-[#0f2e24] text-white"
                        : "border-stone-200 bg-[#fbf8f3]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-[#fbf8f3] p-4 text-xs text-[#545b56]">
                {method === "UPI" && "Instant UPI via GPay / PhonePe / Paytm → resortexotika@okaxis"}
                {method === "CARD" && "Visa / Mastercard / RuPay Debit & Credit Cards"}
                {method === "NETBANKING" && "SBI, HDFC, ICICI, Axis & all major Indian banks"}
              </div>

              {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

              <button
                type="button"
                disabled={loading}
                onClick={completeDemoPayment}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f2e24] py-3 text-sm font-bold text-[#fbf8f3] hover:bg-[#1b4335]"
              >
                <CheckCircle2 className="h-4 w-4 text-[#d4a359]" />
                {loading
                  ? "Verifying…"
                  : `Complete Payment of ₹${demoOrder.amountInr.toLocaleString("en-IN")}`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
