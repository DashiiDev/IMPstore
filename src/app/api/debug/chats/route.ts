import { NextRequest, NextResponse } from "next/server"
import { supabase, supabaseAdmin } from "@/lib/supabase"

export async function GET(req: NextRequest) {
  try {
    console.log("=== DEBUG CHATS API ===")

    const client = supabaseAdmin || supabase

    if (!client) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 500 })
    }

    // Get ALL chats without filter
    const { data: chats, error } = await client
      .from('chats')
      .select('*')
      .order('created_at', { ascending: false })

    console.log("All chats:", chats)
    console.log("Error:", error)

    if (error) {
      return NextResponse.json({ error: error.message, details: error }, { status: 500 })
    }

    return NextResponse.json({ chats, count: chats?.length || 0 })
  } catch (error: any) {
    console.error("Debug API error:", error)
    return NextResponse.json({ error: error.message, stack: error.stack }, { status: 500 })
  }
}
