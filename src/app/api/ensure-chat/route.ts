import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { ensureChatForSession, chatIdForSession } from "@/lib/chat"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("session_id")
    if (!sessionId) {
      return NextResponse.json({ error: "Missing session_id" }, { status: 400 })
    }

    const chatId = chatIdForSession(sessionId)

    // Retrieve the Stripe session to verify payment and get metadata
    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (session.payment_status !== "paid") {
      return NextResponse.json({ ready: false, reason: "unpaid" }, { status: 202 })
    }

    const result = await ensureChatForSession(session)
    return NextResponse.json({ ready: true, chatId: result.chatId, created: result.created })
  } catch (error: any) {
    console.error("=== ENSURE CHAT ERROR ===")
    console.error(error)
    return NextResponse.json({ error: error.message || "Failed" }, { status: 500 })
  }
}
