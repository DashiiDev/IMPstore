import { NextRequest, NextResponse } from "next/server"
import { supabase, supabaseAdmin } from "@/lib/supabase"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params
    const chatId = `chat-${sessionId}`

    console.log("=== API CHAT DEBUG ===")
    console.log("Session ID:", sessionId)
    console.log("Chat ID:", chatId)
    console.log("Supabase admin configured:", !!supabaseAdmin)
    console.log("Supabase configured:", !!supabase)
    console.log("====================")

    // Use supabaseAdmin if available, otherwise fall back to supabase
    const client = supabaseAdmin || supabase

    if (!client) {
      console.error("Supabase client not configured")
      return NextResponse.json({ error: "Supabase not configured" }, { status: 500 })
    }

    const { data: chats, error } = await client
      .from('chats')
      .select('*')
      .eq('chat_id', chatId)
      .limit(1)

    console.log("Query result:", { chats, error })

    if (error) {
      console.error("Error fetching chat:", error)
      return NextResponse.json({ error: error.message, details: error }, { status: 500 })
    }

    if (chats && chats.length > 0) {
      console.log("API: Found chat:", chats[0])
      return NextResponse.json({ chat: chats[0] })
    }

    console.log("API: No chat found")
    return NextResponse.json({ chat: null })
  } catch (error: any) {
    console.error("API error:", error)
    return NextResponse.json({ error: error.message, stack: error.stack }, { status: 500 })
  }
}
