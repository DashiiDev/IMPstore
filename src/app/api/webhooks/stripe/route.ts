import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { headers } from "next/headers"
import { ensureChatForSession } from "@/lib/chat"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(req: NextRequest) {
  try {
    console.log("=== WEBHOOK START ===")
    const body = await req.text()
    const headersList = await headers()
    const signature = headersList.get("stripe-signature")!

    console.log("Webhook body length:", body.length)
    console.log("Webhook signature:", signature ? "present" : "missing")

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
      console.log("Webhook event type:", event.type)
    } catch (err) {
      console.error("Webhook signature verification failed:", err)
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object as Stripe.Checkout.Session
        console.log("Checkout session completed:", session.id)
        console.log("Session metadata:", session.metadata)

        try {
          console.log("=== WEBHOOK DEBUG ===")
          console.log('Session ID:', session.id)
          console.log('Session metadata:', session.metadata)
          console.log('=======================')

          const result = await ensureChatForSession(session)
          console.log(`Chat ${result.created ? "created" : "already existed"}:`, result.chatId)
          console.log("=== WEBHOOK SUCCESS ===")
        } catch (error: any) {
          console.error("Error processing webhook:", error)
          console.error("Error stack:", error.stack)
        }

        break
      case "checkout.session.expired":
        console.log("Checkout session expired")
        break
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("Webhook error:", error)
    console.error("Error stack:", error.stack)
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 })
  }
}
