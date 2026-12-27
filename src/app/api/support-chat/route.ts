import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { supabaseAdmin } from "@/lib/supabase"

// Per-user support chat: one persistent conversation between the customer
// and the support team (boosters/devs). chat_id is derived from the user's
// email so each user gets their own private support chat.

function supportChatId(email: string) {
  const safe = email.toLowerCase().trim().replace(/[^a-z0-9@.\-_]/g, "_")
  return `support-${safe}`
}

export async function GET() {
  try {
    const session = await getServerSession()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!supabaseAdmin) {
      return NextResponse.json({ error: "Database not configured" }, { status: 500 })
    }

    const chatId = supportChatId(session.user.email)

    const { data: existing } = await supabaseAdmin
      .from("chats")
      .select("chat_id")
      .eq("chat_id", chatId)
      .maybeSingle()

    if (!existing) {
      const { error } = await supabaseAdmin.from("chats").insert({
        chat_id: chatId,
        game: "support",
        status: "active",
        current_rank: "",
        desired_rank: "",
        initial_rank: "",
        current_division: 1,
        current_progress: 0,
        progress: 0,
        service_description: "Support Chat",
        customer_email: session.user.email,
        customer_name: session.user.name || "",
        created_at: new Date().toISOString(),
      })

      if (error && error.code !== "23505") {
        console.error("Error creating support chat:", error)
        return NextResponse.json({ error: "Failed to create chat" }, { status: 500 })
      }

      await supabaseAdmin.from("messages").insert({
        chat_id: chatId,
        sender: "System",
        sender_name: "System",
        text: "👋 Welcome to Impulse Store Support! How can we help you today?",
        created_at: new Date().toISOString(),
      })
    }

    return NextResponse.json({ chatId })
  } catch (error: any) {
    console.error("Support chat error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
