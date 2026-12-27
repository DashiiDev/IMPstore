import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { getServerSession } from "next-auth"

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function checkChatAccess(
  chatId: string,
  req: NextRequest
): Promise<{ chat: any; error?: NextResponse }> {
  const session = await getServerSession()

  if (!session?.user) {
    return { chat: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  }

  const userEmail = session.user.email?.toLowerCase()?.trim()
  const userName = session.user.name?.toLowerCase()?.trim()
  const isDev = userEmail === 'm4sterhelisond4shii28113579@gmail.com' || userName === 'whoisdsh'

  const { data: chat, error: chatError } = await supabaseAdmin
    .from('chats')
    .select('*')
    .eq('chat_id', chatId)
    .single()

  if (chatError || !chat) {
    return { chat: null, error: NextResponse.json({ error: "Chat not found" }, { status: 404 }) }
  }

  const chatEmail = chat.customer_email?.toLowerCase()?.trim()
  const chatName = chat.customer_name?.toLowerCase()?.trim()

  // Email match is the primary check; name match only applies when the
  // chat has no email stored (avoids false positives between same-name users)
  const isCustomerOwner =
    (chatEmail && chatEmail === userEmail) ||
    (!chatEmail && chatName && chatName === userName)

  const { data: boosterProfile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('email', userEmail)
    .single()

  const isBooster = boosterProfile?.role === 'booster' || boosterProfile?.role === 'dev'
  const isDevLocal = req.headers.get('x-is-dev') === 'true'
  const isBoosterLocal = req.headers.get('x-is-booster') === 'true'

  const hasAccess = isDev || isDevLocal || isBooster || isBoosterLocal || isCustomerOwner

  if (!hasAccess) {
    return { chat: null, error: NextResponse.json({ error: "Access denied" }, { status: 403 }) }
  }

  return { chat }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params
    const { chat, error } = await checkChatAccess(chatId, req)
    if (error) return error

    const body = await req.json()
    const text = (body.text || "").trim()
    if (!text) {
      return NextResponse.json({ error: "Empty message" }, { status: 400 })
    }

    const isProgressUpdate = body.isProgressUpdate === true
    const progressData = body.progressData ?? null

    const session = await getServerSession()
    const userEmail = session?.user?.email?.toLowerCase()?.trim()
    const isDev = userEmail === 'm4sterhelisond4shii28113579@gmail.com' ||
      session?.user?.name?.toLowerCase()?.trim() === 'whoisdsh'
    const isDevLocal = req.headers.get('x-is-dev') === 'true'
    const isBoosterLocal = req.headers.get('x-is-booster') === 'true'

    const { data: boosterProfile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('email', userEmail)
      .single()
    const isBooster = boosterProfile?.role === 'booster' || boosterProfile?.role === 'dev'

    const senderRole = isDev || isDevLocal ? 'dev' : isBooster || isBoosterLocal ? 'booster' : 'customer'

    const { data: message, error: insertError } = await supabaseAdmin
      .from('messages')
      .insert({
        chat_id: chatId,
        sender: senderRole,
        sender_name: session?.user?.name || 'User',
        sender_image: session?.user?.image || '',
        sender_role: senderRole,
        text,
        is_progress_update: isProgressUpdate,
        progress_data: isProgressUpdate ? progressData : null,
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error inserting message:', insertError)
      return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
    }

    return NextResponse.json({ message })
  } catch (error: any) {
    console.error('Chat access POST error:', error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params
    const { chat, error } = await checkChatAccess(chatId, req)
    if (error) return error

    const session = await getServerSession()
    const userEmail = session?.user?.email?.toLowerCase()?.trim()
    const isDev = userEmail === 'm4sterhelisond4shii28113579@gmail.com' ||
      session?.user?.name?.toLowerCase()?.trim() === 'whoisdsh'
    const isDevLocal = req.headers.get('x-is-dev') === 'true'
    const isBoosterLocal = req.headers.get('x-is-booster') === 'true'

    const { data: boosterProfile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('email', userEmail)
      .single()
    const isBooster = boosterProfile?.role === 'booster' || boosterProfile?.role === 'dev'

    // Only boosters/devs can update progress
    if (!(isDev || isDevLocal || isBooster || isBoosterLocal)) {
      return NextResponse.json({ error: "Only boosters can update progress" }, { status: 403 })
    }

    const body = await req.json()
    const updates: Record<string, any> = {}
    if (typeof body.current_rank === 'string') updates.current_rank = body.current_rank
    if (typeof body.current_division === 'number') updates.current_division = body.current_division
    if (typeof body.progress === 'number') updates.progress = body.progress
    if (typeof body.current_progress === 'number') updates.current_progress = body.current_progress
    if (typeof body.status === 'string') updates.status = body.status
    if (typeof body.final_rank === 'string') updates.final_rank = body.final_rank
    if (typeof body.final_division === 'number') updates.final_division = body.final_division
    if (typeof body.service_description === 'string') updates.service_description = body.service_description

    const { error: updateError } = await supabaseAdmin
      .from('chats')
      .update(updates)
      .eq('chat_id', chatId)

    if (updateError) {
      console.error('Error updating chat:', updateError)
      return NextResponse.json({ error: "Failed to update" }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('Chat access PATCH error:', error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params
    const { error } = await checkChatAccess(chatId, req)
    if (error) return error

    const session = await getServerSession()
    const userEmail = session?.user?.email?.toLowerCase()?.trim()
    const isDev = userEmail === 'm4sterhelisond4shii28113579@gmail.com' ||
      session?.user?.name?.toLowerCase()?.trim() === 'whoisdsh'
    const isDevLocal = req.headers.get('x-is-dev') === 'true'
    const isBoosterLocal = req.headers.get('x-is-booster') === 'true'

    const { data: boosterProfile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('email', userEmail)
      .single()
    const isBooster = boosterProfile?.role === 'booster' || boosterProfile?.role === 'dev'

    if (!(isDev || isDevLocal || isBooster || isBoosterLocal)) {
      return NextResponse.json({ error: "Only boosters/devs can delete chats" }, { status: 403 })
    }

    await supabaseAdmin.from('messages').delete().eq('chat_id', chatId)
    const { error: deleteError } = await supabaseAdmin
      .from('chats')
      .delete()
      .eq('chat_id', chatId)

    if (deleteError) {
      console.error('Error deleting chat:', deleteError)
      return NextResponse.json({ error: "Failed to delete" }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (error: any) {
    console.error('Chat access DELETE error:', error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params
    const { chat, error } = await checkChatAccess(chatId, req)
    if (error) return error

    const { data: messages, error: messagesError } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true })

    if (messagesError) {
      console.error('Error loading messages:', messagesError)
      return NextResponse.json({ error: "Failed to load messages" }, { status: 500 })
    }

    return NextResponse.json({ chat, messages, hasAccess: true })
  } catch (error) {
    console.error('Chat access API error:', error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
