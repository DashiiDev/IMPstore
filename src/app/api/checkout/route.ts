import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
  try {
    console.log("Checkout API called")
    const { cart, total } = await req.json()
    console.log("Cart:", cart)
    console.log("Total:", total)

    if (!cart || cart.length === 0) {
      console.log("Cart is empty")
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 })
    }

    console.log("Creating line items...")
    // Create line items from cart
    const lineItems = cart.map((item: any) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: `${item.gameName} - ${item.service}`,
          description: item.currentRank && item.desiredRank 
            ? `${item.currentRank} → ${item.desiredRank}` 
            : item.service,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: 1,
    }))

    console.log("Line items:", lineItems)
    console.log("Creating Stripe session...")

    // Use production URL if available, otherwise fallback to NEXTAUTH_URL
    const baseUrl = process.env.NEXTAUTH_URL || "https://impulsestore.vercel.app"
    console.log("Base URL:", baseUrl)

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/`,
      metadata: {
        cartItems: JSON.stringify(cart),
        total: total.toString(),
      },
    })

    console.log("Session created:", session.id)
    return NextResponse.json({ sessionId: session.id })
  } catch (error) {
    console.error("Stripe error:", error)
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 })
  }
}
