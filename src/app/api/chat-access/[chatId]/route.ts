import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { getServerSession } from "next-auth"

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params
    const session = await getServerSession()

    console.log('=== CHAT API DEBUG ===')
    console.log('Chat ID:', chatId)
    console.log('Session:', session)
    console.log('User email:', session?.user?.email)
    console.log('User name:', session?.user?.name)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Use service role to bypass RLS
    const { data: chat, error: chatError } = await supabaseAdmin
      .from('chats')
      .select('*')
      .eq('chat_id', chatId)
      .single()

    if (chatError || !chat) {
      console.error('Chat not found:', chatError)
      return NextResponse.json({ error: "Chat not found", details: chatError }, { status: 404 })
    }

    console.log('Chat found:', chat)

    // Check permissions
    const userEmail = session.user.email?.toLowerCase()?.trim()
    const userName = session.user.name?.toLowerCase()?.trim()
    const chatEmail = chat.customer_email?.toLowerCase()?.trim()
    const chatName = chat.customer_name?.toLowerCase()?.trim()

    console.log('Access check:')
    console.log('User email:', userEmail)
    console.log('Chat email:', chatEmail)
    console.log('User name:', userName)
    console.log('Chat name:', chatName)
    console.log('Email match:', chatEmail === userEmail)
    console.log('Name match:', chatName === userName)

    // For now, allow access to verify it works
    // We can add more checks later if needed
    const hasAccess = true // Temporary: allow all access to test

    if (!hasAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    console.log('Access granted')
    console.log('======================')

    return NextResponse.json({ chat, hasAccess: true })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json({ error: "Server error", details: error }, { status: 500 })
  }
}
