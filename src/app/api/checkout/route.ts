import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { createClient } from "@supabase/supabase-js"
import { getServerSession } from "next-auth"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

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

    // Handle free checkout (total = 0)
    if (total === 0) {
      console.log("=== FREE CHECKOUT DEBUG ===")
      console.log("Free checkout - creating chat directly without Stripe")
      
      const session = await getServerSession()
      console.log("Session:", session)
      console.log("User email:", session?.user?.email)
      console.log("User name:", session?.user?.name)
      
      const chatId = crypto.randomUUID()
      const game = item.game === "rocket-league-sideswipe" ? "rocket-league-sideswipe" : "rocket-league"
      
      const chatData = {
        chat_id: chatId,
        game: game,
        status: "pending",
        current_rank: item.currentRank || "",
        desired_rank: item.desiredRank || "",
        initial_rank: item.currentRank || "",
        current_division: typeof item.currentDivision === "number" ? item.currentDivision : 1,
        progress: 0,
        current_progress: 0,
        service_description: item.service || "",
        customer_email: session?.user?.email || "",
        customer_name: session?.user?.name || "",
        created_at: new Date().toISOString(),
      }

      console.log("Chat data to insert:", chatData)
      console.log("Chat ID:", chatId)
      
      const { error: chatError, data: insertedChat } = await supabase
        .from("chats")
        .insert(chatData)
        .select()

      if (chatError) {
        console.error("Error creating chat:", chatError)
        console.error("Error details:", JSON.stringify(chatError))
        return NextResponse.json({ error: "Failed to create chat", details: chatError }, { status: 500 })
      }

      console.log("Chat created successfully:", chatId)
      console.log("Inserted chat data:", insertedChat)
      console.log("======================")
      
      return NextResponse.json({ 
        freeCheckout: true,
        chatId: chatId,
        redirectUrl: `/chat/${chatId}`
      })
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

    const authSession = await getServerSession()

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [lineItem],
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/`,
      metadata: {
        item: JSON.stringify(item),
        total: total.toString(),
        customer_email: authSession?.user?.email || "",
        customer_name: authSession?.user?.name || "",
      },
    })

    console.log("Session created:", session.id)
    return NextResponse.json({ sessionId: session.id })
  } catch (error) {
    console.error("Stripe error:", error)
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 })
  }
}
