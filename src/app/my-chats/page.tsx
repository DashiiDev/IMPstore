"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { supabase } from "@/lib/supabase"

interface Chat {
  id: string
  game: string
  status: "pending" | "active" | "completed"
  lastMessage: string
  lastMessageTime?: Date
  boosterName?: string
  service?: string
}

export default function MyChatsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [chats, setChats] = useState<Chat[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [userRole, setUserRole] = useState<"customer" | "booster" | "dev">("customer")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
    }
  }, [status, router])

  useEffect(() => {
    // Check user role
    const isDev = localStorage.getItem("isDev") === "true"
    const isBooster = localStorage.getItem("isBooster") === "true"
    
    if (isDev) setUserRole("dev")
    else if (isBooster) setUserRole("booster")
    else setUserRole("customer")
  }, [])

  useEffect(() => {
    if (!supabase) {
      console.error('Supabase is not configured')
      setIsLoading(false)
      return
    }

    // Load chats from Supabase
    loadChats()
    
    // Subscribe to new messages
    const channel = supabase
      .channel('my-chats-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages'
        },
        () => loadChats()
      )
      .subscribe()

    return () => {
      if (supabase) supabase.removeChannel(channel)
    }
  }, [userRole])

  const loadChats = async () => {
    setIsLoading(true)
    try {
      // Get user role flags from localStorage
      const isDev = localStorage.getItem("isDev") === "true"
      const isBooster = localStorage.getItem("isBooster") === "true"
      
      // Fetch chats via API route that handles permissions
      const response = await fetch('/api/my-chats', {
        headers: {
          'x-is-dev': isDev.toString(),
          'x-is-booster': isBooster.toString(),
        }
      })
      const data = await response.json()

      if (!response.ok) {
        console.error('Failed to load chats:', data)
        setChats([])
        setIsLoading(false)
        return
      }

      const { chats: chatsData, userRole: apiUserRole } = data

      if (!chatsData || chatsData.length === 0) {
        setChats([])
        setIsLoading(false)
        return
      }

      // Get last message for each chat
      const chatList: Chat[] = await Promise.all(
        chatsData.map(async (chat: any) => {
          const { data: messagesData } = await supabase!
            .from('messages')
            .select('*')
            .eq('chat_id', chat.chat_id)
            .order('created_at', { ascending: false })
            .limit(1)

          const lastMsg = messagesData && messagesData.length > 0 ? messagesData[0] : null
          
          // Extract service from the first system message
          let service = "Boosting Service"
          if (lastMsg && lastMsg.sender_name === "System") {
            const match = lastMsg.text.match(/Order created: (.+)/)
            if (match) {
              service = match[1]
            }
          }
          
          return {
            id: chat.chat_id,
            game: chat.game,
            status: chat.status as "pending" | "active" | "completed",
            lastMessage: lastMsg?.text || "No messages yet",
            lastMessageTime: lastMsg ? new Date(lastMsg.created_at) : new Date(chat.created_at),
            boosterName: lastMsg && lastMsg.sender_name !== "System" ? lastMsg.sender_name : undefined,
            service,
          }
        })
      )

      setChats(chatList)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getGameIcon = (game: string) => {
    if (game === "rocket-league") return "/imgs/KE6nXem.png"
    if (game === "rocket-league-sideswipe") return "/imgs/RL_Sideswipe_Coverart.png"
    return "/imgs/Imp/pfp impulse.png"
  }

  const getStatusColor = (status: string) => {
    if (status === "active") return "bg-green-600"
    if (status === "pending") return "bg-yellow-600"
    return "bg-gray-600"
  }

  const getStatusText = (status: string) => {
    if (status === "active") return "Em Andamento"
    if (status === "pending") return "Aguardando Booster"
    return "Concluído"
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#313338] flex items-center justify-center">
        <div className="text-white text-2xl font-semibold">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 pt-16">
      {/* Header */}
      <div className="h-12 glass border-b border-gray-700 px-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/")} className="text-gray-400 hover:text-white transition-colors">
            ← Voltar
          </button>
          <h1 className="text-white font-bold text-xl">Meus Chats</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
            {session?.user?.name?.[0] || "U"}
          </div>
          <span className="text-white font-semibold text-sm">{session?.user?.name}</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-sm">Loading chats...</p>
          </div>
        ) : chats.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-[#1f2023] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-500 text-sm">No active chats</p>
            <p className="text-gray-600 text-xs mt-2">Chats will appear after you make purchases</p>
          </div>
        ) : (
          <div className="space-y-2">
            {chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => router.push(`/chat/${chat.id}`)}
                className="flex items-center gap-3 p-4 glass rounded-lg cursor-pointer hover:bg-gray-700 transition-colors border border-gray-700"
              >
                {/* Booster Avatar */}
                <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {chat.boosterName ? chat.boosterName[0] : "⚡"}
                </div>

                {/* Chat Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-white font-semibold truncate">
                      {chat.boosterName || "Aguardando Booster"}
                    </p>
                    <Image
                      src={getGameIcon(chat.game)}
                      alt="Game"
                      width={16}
                      height={16}
                      className="rounded flex-shrink-0"
                      unoptimized
                    />
                  </div>
                  <p className="text-gray-400 text-xs truncate">{chat.service}</p>
                  <p className="text-gray-500 text-xs truncate mt-1">{chat.lastMessage}</p>
                </div>

                {/* Status */}
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <span className={`px-2 py-0.5 text-[10px] font-bold text-white rounded-full ${getStatusColor(chat.status)}`}>
                    {getStatusText(chat.status)}
                  </span>
                  {chat.lastMessageTime && (
                    <p className="text-gray-500 text-xs">
                      {new Date(chat.lastMessageTime).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
