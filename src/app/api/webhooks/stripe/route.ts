import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { headers } from "next/headers"
import { supabase, supabaseAdmin } from "@/lib/supabase"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

// Rocket League rank order for progression
const rlRanks = [
  "Bronze 1", "Bronze 2", "Bronze 3",
  "Silver 1", "Silver 2", "Silver 3",
  "Gold 1", "Gold 2", "Gold 3",
  "Platinum 1", "Platinum 2", "Platinum 3",
  "Diamond 1", "Diamond 2", "Diamond 3",
  "Champion 1", "Champion 2", "Champion 3",
  "Grand Champion 1", "Grand Champion 2", "Grand Champion 3",
  "SSL"
]

// Rocket League Sideswipe rank order for progression
const rlssRanks = [
  "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion", "Grand Champion"
]

const getProgressionList = (game: string, currentRank: string, desiredRank: string) => {
  const ranks = game === "rocket-league" ? rlRanks : rlssRanks
  
  if (!currentRank || !desiredRank) return []
  
  const fromIndex = ranks.indexOf(currentRank)
  const toIndex = ranks.indexOf(desiredRank)
  
  if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) return []
  
  return ranks.slice(fromIndex, toIndex + 1)
}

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

        // Get item from metadata
        const itemData = session.metadata?.item
        if (!itemData) {
          console.error("No item in metadata")
          console.error("Full metadata:", session.metadata)
          break
        }

        const item = JSON.parse(itemData)
        console.log("Item:", item)

        // Use supabaseAdmin if available, otherwise fall back to supabase
        const client = supabaseAdmin || supabase

        if (!client) {
          console.error("Supabase client not configured")
          break
        }

        try {
          // Generate unique chat ID based on game - use session ID directly
          const game = item.game === "rocket-league" ? "rocket-league" : item.game === "rocket-league-sideswipe" ? "rocket-league-sideswipe" : "rocket-league"
          const chatId = `chat-${session.id}` // Simple chat ID using session ID

          // Parse current and desired rank from item
          const currentRank = item.currentRank || ""
          const desiredRank = item.desiredRank || ""

          console.log('=== WEBHOOK DEBUG ===')
          console.log('Session ID:', session.id)
          console.log('Item game:', item.game)
          console.log('Item gameName:', item.gameName)
          console.log('Detected game:', game)
          console.log('Chat ID:', chatId)
          console.log('Current:', currentRank, 'Desired:', desiredRank)
          console.log('=======================')

          // Create chat in Supabase
          const { error: chatError, data: chatData } = await client
            .from('chats')
            .insert({
              chat_id: chatId,
              game: game,
              status: "pending",
              current_rank: currentRank,
              desired_rank: desiredRank,
              initial_rank: currentRank,
              service_description: item.service,
              customer_email: session.customer_details?.email || "",
              customer_name: session.customer_details?.name || "",
              created_at: new Date().toISOString(),
            })
            .select()

          if (chatError) {
            console.error("Error creating chat:", chatError)
            console.error("Chat error details:", JSON.stringify(chatError))
            break
          }

          console.log("Chat created successfully:", chatData)

          // Generate progression list
          const progression = getProgressionList(game, currentRank, desiredRank)
          const progressionText = progression.length > 0
            ? `\n\n📊 **Progressão do Boost:**\n${progression.join(" → ")}`
            : ""

          // Create initial system message with progression
          const { error: messageError } = await client
            .from('messages')
            .insert({
              chat_id: chatId,
              sender_name: "System",
              text: `🎮 **Order Created**\n\nService: ${item.service}\n${currentRank && desiredRank ? `From: ${currentRank}\nTo: ${desiredRank}\n` : ""}Price: $${item.price.toFixed(2)}${progressionText}`,
              created_at: new Date().toISOString(),
            })

          if (messageError) {
            console.error("Error creating message:", messageError)
          } else {
            console.log("Message created successfully")
          }

          console.log("=== WEBHOOK SUCCESS ===")
        } catch (error: any) {
          console.error("Error processing item:", error)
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
