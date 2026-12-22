import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(req: NextRequest) {
  try {
    console.log("Checkout API called")
    const { item, total } = await req.json()
    console.log("Item:", item)
    console.log("Total:", total)

    if (!item) {
      console.log("No item provided")
      return NextResponse.json({ error: "No item provided" }, { status: 400 })
    }

    console.log("Creating line item...")
    // Create line item from single item
    const lineItem = {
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
    }

    console.log("Line item:", lineItem)
    console.log("Creating Stripe session...")

    // Use production URL if available, otherwise fallback to NEXTAUTH_URL
    const baseUrl = process.env.NEXTAUTH_URL || "https://impulsestore.vercel.app"
    console.log("Base URL:", baseUrl)

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [lineItem],
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/`,
      metadata: {
        item: JSON.stringify(item),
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
