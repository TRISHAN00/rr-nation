"use client";

import InnerBanner from "@/app/components/common/InnerBanner";
import { CheckCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CheckoutSuccessPage() {
  const [order, setOrder] = useState(null);

  useEffect(() => {
    try {
      setOrder(JSON.parse(sessionStorage.getItem("lastShopOrder") || "null"));
    } catch {
      setOrder(null);
    }
  }, []);

  const isCod = order?.paymentMethod === "COD";

  return (
    <>
      <InnerBanner title="Order Confirmed" />

      <div className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-md mx-auto">
          <CheckCircle className="text-[#00a19a] mx-auto mb-6" size={72} />
          <h1 className="text-3xl font-bold text-[#001819] mb-3">Thank You!</h1>
          <p className="text-gray-600 mb-2">Your order has been placed successfully.</p>
          {order?.orderNumber && (
            <p className="text-sm text-gray-500 mb-2">
              Order number: <span className="font-semibold text-[#001819]">{order.orderNumber}</span>
            </p>
          )}
          {isCod ? (
            <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-8">
              Cash on Delivery: please keep{" "}
              <span className="font-bold">৳ {Number(order.amount || 0).toLocaleString()}</span> ready and pay
              when your order is delivered.
            </p>
          ) : (
            <p className="text-gray-500 text-sm mb-8">
              A confirmation email has been sent to your email address.
            </p>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/shop"
              className="w-full sm:w-auto rounded-xl bg-[#00a19a] px-8 py-3 text-sm font-bold text-white shadow-lg shadow-teal-500/20 hover:bg-[#008c86] active:scale-95 transition-all text-center"
            >
              Continue Shopping
            </Link>
            <Link
              href="/shop/orders"
              className="w-full sm:w-auto rounded-xl border border-[#00a19a] px-8 py-3 text-sm font-bold text-[#00a19a] hover:bg-[#00a19a]/5 transition-all text-center"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
