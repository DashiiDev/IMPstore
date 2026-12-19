"use client"

import { useState } from "react"
import { useCart } from "@/contexts/CartContext"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function CartModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { cart, removeFromCart, clearCart, cartTotal } = useCart()
  const router = useRouter()
  const [paymentMethod, setPaymentMethod] = useState<"card" | "pix" | "link">("card")

  const handleCheckout = async () => {
    if (cart.length === 0) return

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart,
          total: cartTotal,
          paymentMethod,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || "Failed to create checkout session")
        return
      }

      const { sessionId } = data
      const stripe = (window as any).Stripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
      const { error } = await stripe.redirectToCheckout({ sessionId })
      
      if (error) {
        alert(error.message || "Failed to redirect to checkout")
      }
    } catch (error) {
      alert("Failed to initiate checkout")
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="glass rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Shopping Cart</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">×</button>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Your cart is empty</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 glass-light rounded-xl">
                  <div className="flex items-center gap-4">
                    {item.image && (
                      <div className="relative w-16 h-16">
                        <Image src={item.image} alt={item.gameName} fill className="object-cover rounded-lg" unoptimized />
                      </div>
                    )}
                    <div>
                      <p className="text-white font-semibold">{item.gameName}</p>
                      <p className="text-gray-400 text-sm">{item.service}</p>
                      {item.currentRank && item.desiredRank && (
                        <p className="text-purple-400 text-xs">{item.currentRank} → {item.desiredRank}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-white font-bold">${item.price}</p>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-300">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 011-1h12a1 1 0 0111v6M5 7h14" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-purple-500/20 pt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-400">Total</span>
                <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                  ${cartTotal.toFixed(2)}
                </span>
              </div>

              {/* Payment Method Selection */}
              <div className="mb-4">
                <p className="text-gray-400 text-sm mb-2">Forma de Pagamento</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 rounded-xl border ${
                      paymentMethod === "card"
                        ? "border-purple-500 bg-purple-500/20"
                        : "border-purple-500/20 glass hover:bg-purple-500/10"
                    } transition-all`}
                  >
                    <p className="text-white text-sm font-medium">💳 Cartões</p>
                  </button>
                  <button
                    onClick={() => setPaymentMethod("pix")}
                    className={`p-3 rounded-xl border ${
                      paymentMethod === "pix"
                        ? "border-purple-500 bg-purple-500/20"
                        : "border-purple-500/20 glass hover:bg-purple-500/10"
                    } transition-all`}
                  >
                    <p className="text-white text-sm font-medium">🟣 PIX</p>
                  </button>
                  <button
                    onClick={() => setPaymentMethod("link")}
                    className={`p-3 rounded-xl border ${
                      paymentMethod === "link"
                        ? "border-purple-500 bg-purple-500/20"
                        : "border-purple-500/20 glass hover:bg-purple-500/10"
                    } transition-all`}
                  >
                    <p className="text-white text-sm font-medium">🔗 Link</p>
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={clearCart} className="flex-1 py-3 rounded-xl glass hover:bg-red-600/20 text-white transition-colors">
                  Clear Cart
                </button>
                <button onClick={handleCheckout} className="flex-1 btn-primary py-3 rounded-xl">
                  Checkout
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
