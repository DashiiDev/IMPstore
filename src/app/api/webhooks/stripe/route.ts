import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { headers } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(req: NextRequest) {
  try {
    const body = await req.text()
    const headersList = await headers()
    const signature = headersList.get("stripe-signature")!

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err) {
      console.error("Webhook signature verification failed:", err)
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object as Stripe.Checkout.Session
        console.log("Checkout session completed:", session.id)
        
        // Get cart items from metadata
        const cartItems = session.metadata?.cartItems
        if (!cartItems) {
          console.error("No cart items in metadata")
          break
        }

        const cart = JSON.parse(cartItems)
        console.log("Cart items:", cart)

        // Create chat for each cart item
        for (const item of cart) {
          if (!supabaseAdmin) {
            console.error("Supabase admin client not configured")
            continue
          }

          try {
            // Generate unique chat ID
            const chatId = `chat-${session.id}-${item.gameName}-${Date.now()}`

            // Create chat in Supabase
            const { error: chatError } = await supabaseAdmin
              .from('chats')
              .insert({
                chat_id: chatId,
                game: item.gameName === "Rocket League" ? "rocket-league" : "rocket-league-sideswipe",
                status: "pending",
                created_at: new Date().toISOString(),
              })

            if (chatError) {
              console.error("Error creating chat:", chatError)
              continue
            }

            // Create initial system message
            const { error: messageError } = await supabaseAdmin
              .from('messages')
              .insert({
                chat_id: chatId,
                sender_name: "System",
                text: `Order created: ${item.service}${item.currentRank && item.desiredRank ? ` (${item.currentRank} → ${item.desiredRank})` : ""}\nPrice: $${item.price.toFixed(2)}`,
                created_at: new Date().toISOString(),
              })

            if (messageError) {
              console.error("Error creating message:", messageError)
            }

            console.log("Chat created successfully:", chatId)
          } catch (error) {
            console.error("Error processing cart item:", error)
          }
        }
        
        break
      case "checkout.session.expired":
        console.log("Checkout session expired")
        break
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }
}
