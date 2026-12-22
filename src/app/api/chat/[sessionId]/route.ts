import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params
    const chatId = `chat-${sessionId}`

    console.log("API: Looking for chat ID:", chatId)

    if (!supabaseAdmin) {
      console.error("Supabase admin client not configured")
      return NextResponse.json({ error: "Supabase not configured" }, { status: 500 })
    }

    const { data: chats, error } = await supabaseAdmin
      .from('chats')
      .select('*')
      .eq('chat_id', chatId)
      .limit(1)

    if (error) {
      console.error("Error fetching chat:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (chats && chats.length > 0) {
      console.log("API: Found chat:", chats[0])
      return NextResponse.json({ chat: chats[0] })
    }

    console.log("API: No chat found")
    return NextResponse.json({ chat: null })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
