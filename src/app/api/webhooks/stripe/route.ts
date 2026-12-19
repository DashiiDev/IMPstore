import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { headers } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase"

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

            // Parse current and desired rank from item
            const currentRank = item.currentRank || ""
            const desiredRank = item.desiredRank || ""
            const game = item.gameName === "Rocket League" ? "rocket-league" : item.gameName === "Rocket League Sideswipe" ? "rocket-league-sideswipe" : "rocket-league"

            console.log('=== WEBHOOK DEBUG ===')
            console.log('Item gameName:', item.gameName)
            console.log('Detected game:', game)
            console.log('Current:', currentRank, 'Desired:', desiredRank)
            console.log('=======================')

            // Create chat in Supabase
            const { error: chatError } = await supabaseAdmin
              .from('chats')
              .insert({
                chat_id: chatId,
                game: game,
                status: "pending",
                current_rank: currentRank,
                desired_rank: desiredRank,
                initial_rank: currentRank,
                service_description: item.service, // Save full service description
                created_at: new Date().toISOString(),
              })

            if (chatError) {
              console.error("Error creating chat:", chatError)
              continue
            }

            // Generate progression list
            const progression = getProgressionList(game, currentRank, desiredRank)
            const progressionText = progression.length > 0 
              ? `\n\n📊 **Progressão do Boost:**\n${progression.join(" → ")}`
              : ""

            // Create initial system message with progression
            const { error: messageError } = await supabaseAdmin
              .from('messages')
              .insert({
                chat_id: chatId,
                sender_name: "System",
                text: `🎮 **Order Created**\n\nService: ${item.service}\n${currentRank && desiredRank ? `From: ${currentRank}\nTo: ${desiredRank}\n` : ""}Price: $${item.price.toFixed(2)}${progressionText}`,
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
