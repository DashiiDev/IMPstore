import Stripe from "stripe"
import { supabaseAdmin, supabase } from "@/lib/supabase"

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

export function chatIdForSession(sessionId: string) {
  return `chat-${sessionId}`
}

/**
 * Creates the chat + initial message for a paid Stripe Checkout session.
 * Idempotent: returns the existing chat if it was already created (e.g. by the webhook).
 */
export async function ensureChatForSession(session: Stripe.Checkout.Session) {
  const client = supabaseAdmin || supabase
  if (!client) throw new Error("Supabase client not configured")

  const chatId = chatIdForSession(session.id)

  // If chat already exists (webhook may have created it), return it
  const { data: existing } = await client
    .from("chats")
    .select("chat_id")
    .eq("chat_id", chatId)
    .maybeSingle()

  if (existing) {
    return { chatId, created: false }
  }

  const itemData = session.metadata?.item
  if (!itemData) {
    throw new Error("No item in session metadata")
  }
  const item = JSON.parse(itemData)

  const game =
    item.game === "rocket-league-sideswipe" ? "rocket-league-sideswipe" : "rocket-league"

  const currentRank = item.currentRank || ""
  const desiredRank = item.desiredRank || ""

  // Prefer the logged-in user's email/name passed via metadata,
  // fall back to what Stripe collected at checkout
  const customerEmail =
    session.metadata?.customer_email || session.customer_details?.email || ""
  const customerName =
    session.metadata?.customer_name || session.customer_details?.name || ""

  const { error: chatError } = await client.from("chats").insert({
    chat_id: chatId,
    game: game,
    status: "pending",
    current_rank: currentRank,
    desired_rank: desiredRank,
    initial_rank: currentRank,
    service_description: item.service,
    customer_email: customerEmail,
    customer_name: customerName,
    created_at: new Date().toISOString(),
  })

  if (chatError) {
    // Race condition: webhook may have inserted between our check and insert
    if (chatError.code === "23505") {
      return { chatId, created: false }
    }
    throw chatError
  }

  const progression = getProgressionList(game, currentRank, desiredRank)
  const progressionText =
    progression.length > 0
      ? `\n\n📊 **Progressão do Boost:**\n${progression.join(" → ")}`
      : ""

  await client.from("messages").insert({
    chat_id: chatId,
    sender_name: "System",
    text: `🎮 **Order Created**\n\nService: ${item.service}\n${currentRank && desiredRank ? `From: ${currentRank}\nTo: ${desiredRank}\n` : ""}Price: $${item.price.toFixed(2)}${progressionText}`,
    created_at: new Date().toISOString(),
  })

  return { chatId, created: true }
}
