import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { getServerSession } from "next-auth"

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession()

    console.log('=== MY CHATS API ===')
    console.log('Session user:', session?.user?.email, session?.user?.name)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userEmail = session.user.email?.toLowerCase()?.trim()
    const userName = session.user.name?.toLowerCase()?.trim()
    const isDev = userEmail === 'm4sterhelisond4shii28113579@gmail.com' || userName === 'whoisdsh'

    // Check if user is booster
    const { data: boosterProfile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('email', userEmail)
      .single()
    
    const isBooster = boosterProfile?.role === 'booster' || boosterProfile?.role === 'dev'
    
    // Also check localStorage flags via headers
    const isDevLocal = req.headers.get('x-is-dev') === 'true'
    const isBoosterLocal = req.headers.get('x-is-booster') === 'true'
    
    const hasFullAccess = isDev || isDevLocal || isBooster || isBoosterLocal

    console.log('Is dev:', isDev)
    console.log('Is booster:', isBooster)
    console.log('Is dev (localStorage):', isDevLocal)
    console.log('Is booster (localStorage):', isBoosterLocal)
    console.log('Has full access:', hasFullAccess)

    const { data: allChats, error } = await supabaseAdmin
      .from('chats')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading chats:', error)
      return NextResponse.json({ error: "Failed to load chats" }, { status: 500 })
    }

    // Non-privileged users only see chats they purchased.
    // Email match is primary; name match only applies when the chat has no email.
    const chats = hasFullAccess
      ? allChats
      : (allChats || []).filter((chat: any) => {
          const chatEmail = chat.customer_email?.toLowerCase()?.trim()
          const chatName = chat.customer_name?.toLowerCase()?.trim()
          return (chatEmail && chatEmail === userEmail) ||
            (!chatEmail && chatName && chatName === userName)
        })

    // Attach the last message of each chat so the client doesn't need
    // direct access to the messages table
    const chatsWithLastMessage = await Promise.all(
      (chats || []).map(async (chat: any) => {
        const { data: lastMsg } = await supabaseAdmin
          .from('messages')
          .select('text, created_at, sender_name')
          .eq('chat_id', chat.chat_id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
        return { ...chat, last_message: lastMsg }
      })
    )

    return NextResponse.json({ chats: chatsWithLastMessage, userRole: isDev ? 'dev' : isBooster ? 'booster' : 'customer' })
  } catch (error) {
    console.error('My chats API error:', error)
    return NextResponse.json({ error: "Server error", details: error }, { status: 500 })
  }
}
