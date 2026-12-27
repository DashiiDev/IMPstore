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

    console.log('=== CHAT ACCESS API ===')
    console.log('Chat ID:', chatId)
    console.log('Session user:', session?.user?.email, session?.user?.name)
    console.log('Headers:', {
      'x-is-dev': req.headers.get('x-is-dev'),
      'x-is-booster': req.headers.get('x-is-booster'),
    })

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check user role
    const userEmail = session.user.email?.toLowerCase()?.trim()
    const userName = session.user.name?.toLowerCase()?.trim()
    const isDev = userEmail === 'm4sterhelisond4shii28113579@gmail.com' || userName === 'whoisdsh'
    
    // Use service role to bypass RLS
    const { data: chat, error: chatError } = await supabaseAdmin
      .from('chats')
      .select('*')
      .eq('chat_id', chatId)
      .single()

    if (chatError || !chat) {
      console.error('Chat not found:', chatError)
      return NextResponse.json({ error: "Chat not found" }, { status: 404 })
    }

    console.log('Chat found:', chat)
    console.log('Chat customer_email:', chat.customer_email)
    console.log('Chat customer_name:', chat.customer_name)
    console.log('Chat status:', chat.status)
    console.log('Chat created_at:', chat.created_at)

    // Check if user has access
    const chatEmail = chat.customer_email?.toLowerCase()?.trim()
    const chatName = chat.customer_name?.toLowerCase()?.trim()
    
    const isCustomerOwner = chatEmail === userEmail || chatName === userName
    
    // Check if user is booster or dev
    const { data: boosterProfile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('email', userEmail)
      .single()
    
    const isBooster = boosterProfile?.role === 'booster' || boosterProfile?.role === 'dev'
    
    // Also check localStorage flags via headers (for compatibility)
    const isDevLocal = req.headers.get('x-is-dev') === 'true'
    const isBoosterLocal = req.headers.get('x-is-booster') === 'true'
    
    const hasAccess = isDev || isDevLocal || isBooster || isBoosterLocal || isCustomerOwner

    console.log('=== ACCESS CHECK DEBUG ===')
    console.log('User email:', userEmail)
    console.log('User name:', userName)
    console.log('Chat email:', chatEmail)
    console.log('Chat name:', chatName)
    console.log('Is dev (email):', isDev)
    console.log('Is dev (localStorage):', isDevLocal)
    console.log('Is booster (profile):', isBooster)
    console.log('Is booster (localStorage):', isBoosterLocal)
    console.log('Is customer owner:', isCustomerOwner)
    console.log('Booster profile:', boosterProfile)
    console.log('Has access:', hasAccess)
    console.log('========================')

    if (!hasAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Load messages
    const { data: messages, error: messagesError } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true })

    if (messagesError) {
      console.error('Error loading messages:', messagesError)
      return NextResponse.json({ error: "Failed to load messages" }, { status: 500 })
    }

    console.log('Messages loaded:', messages?.length)
    console.log('======================')

    return NextResponse.json({ chat, messages, hasAccess: true })
  } catch (error) {
    console.error('Chat access API error:', error)
    return NextResponse.json({ error: "Server error", details: error }, { status: 500 })
  }
}
