"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import Image from "next/image"
import { supabase } from "@/lib/supabase"

interface Message {
  id: string
  sender: "customer" | "booster" | "dev"
  text: string
  timestamp: Date
  senderName?: string
  senderImage?: string
  senderRole?: "dev" | "booster" | "customer"
  game?: string
}

export default function ChatPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const chatId = params.chatId as string
  const [game, setGame] = useState<string>("rocket-league") // Load from Supabase

  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [userRole, setUserRole] = useState<"dev" | "booster" | "customer">("customer")
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [chatData, setChatData] = useState<any>(null)
  const [hasAccess, setHasAccess] = useState(false)
  const [accessDenied, setAccessDenied] = useState(false)
  const [boostProgress, setBoostProgress] = useState({
    currentRank: "",
    currentDivision: 1,
    progress: 0,
    desiredRank: ""
  })

  // Division options based on game
  const divisionOptions = game === "rocket-league" ? [1, 2, 3, 4] : [1, 2, 3, 4, 5]
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
    }
  }, [status, router])

  useEffect(() => {
    // Scroll to bottom when messages change
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    // Check user role
    const isDev = localStorage.getItem("isDev") === "true"
    const isBooster = localStorage.getItem("isBooster") === "true"
    
    if (isDev) setUserRole("dev")
    else if (isBooster) setUserRole("booster")
    else setUserRole("customer")
  }, [])

  useEffect(() => {
    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  // Load messages from Supabase
  useEffect(() => {
    if (!supabase) {
      console.error('Supabase is not configured')
      setIsLoading(false)
      return
    }

    // Check access permissions before loading
    checkAccessPermissions()
  }, [chatId, userRole])

  const checkAccessPermissions = async () => {
    if (!supabase) return

    setIsLoading(true)
    try {
      // Get chat data to check ownership
      const { data: chat, error: chatError } = await supabase
        .from('chats')
        .select('*')
        .eq('chat_id', chatId)
        .single()

      if (chatError || !chat) {
        console.error('Chat not found:', chatError)
        setAccessDenied(true)
        setIsLoading(false)
        return
      }

      setChatData(chat)
      setGame(chat.game || "rocket-league")

      // Set boost progress from chat data
      setBoostProgress({
        currentRank: chat.current_rank || "",
        currentDivision: chat.current_division || 1,
        progress: chat.progress || 0,
        desiredRank: chat.desired_rank || ""
      })

      // Check if user has access
      const isDev = localStorage.getItem("isDev") === "true"
      const isBooster = localStorage.getItem("isBooster") === "true"
      const userEmail = session?.user?.email?.toLowerCase()?.trim()
      const userName = session?.user?.name?.toLowerCase()?.trim()
      const chatEmail = chat.customer_email?.toLowerCase()?.trim()
      const chatName = chat.customer_name?.toLowerCase()?.trim()

      console.log('=== ACCESS CHECK DEBUG ===')
      console.log('User email:', userEmail)
      console.log('User name:', userName)
      console.log('Chat email:', chatEmail)
      console.log('Chat name:', chatName)
      console.log('Is dev:', isDev)
      console.log('Is booster:', isBooster)
      console.log('Email match:', chatEmail === userEmail)
      console.log('Name match:', chatName === userName)
      console.log('========================')

      // Allow access if:
      // 1. User is dev
      // 2. User is booster
      // 3. User is the customer who owns this chat (case-insensitive comparison)
      const isCustomerOwner = chatEmail === userEmail || chatName === userName

      if (isDev || isBooster || isCustomerOwner) {
        setHasAccess(true)
        loadMessages()
      } else {
        setAccessDenied(true)
      }
    } catch (error) {
      console.error('Error checking access:', error)
      setAccessDenied(true)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!hasAccess || !supabase) return
    
    // Subscribe to new messages in real-time
    const channel = supabase
      .channel(`chat:${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`
        },
        (payload) => {
          const newMsg = payload.new as any
          const message: Message = {
            id: newMsg.id,
            sender: newMsg.sender,
            text: newMsg.text,
            timestamp: new Date(newMsg.created_at),
            senderName: newMsg.sender_name,
            senderImage: newMsg.sender_image,
            senderRole: newMsg.sender_role as "dev" | "booster" | "customer",
            game: game,
          }
          
          setMessages(prev => [...prev, message])
          
          // Show notification if message is from someone else
          if (newMsg.sender !== userRole) {
            setUnreadCount(prev => prev + 1)
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("New Message", {
                body: `${newMsg.sender_name}: ${newMsg.text}`,
                icon: "/imgs/Imp/pfp impulse.png"
              })
            }
          }
        }
      )
      .subscribe()

    return () => {
      if (supabase) supabase.removeChannel(channel)
    }
  }, [chatId, userRole, game, hasAccess])

  const loadMessages = async () => {
    if (!supabase) {
      console.error('Supabase is not configured')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      // Load messages
      const { data: messagesData, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error loading messages:', error)
      } else if (messagesData) {
        const formattedMessages: Message[] = messagesData.map(msg => ({
          id: msg.id,
          sender: msg.sender as "customer" | "booster" | "dev",
          text: msg.text,
          timestamp: new Date(msg.created_at),
          senderName: msg.sender_name || undefined,
          senderImage: msg.sender_image || undefined,
          senderRole: msg.sender_role as "dev" | "booster" | "customer" | undefined,
          game: game,
        }))
        setMessages(formattedMessages)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return
    if (!supabase) {
      console.error('Supabase is not configured')
      return
    }

    const messageData = {
      chat_id: chatId,
      sender: userRole === "customer" ? "customer" : userRole === "booster" ? "booster" : "dev",
      text: newMessage,
      sender_name: session?.user?.name || (userRole === "booster" ? "Booster" : userRole === "dev" ? "Dev" : "Customer"),
      sender_image: session?.user?.image || "",
      sender_role: userRole,
    }

    try {
      const { error } = await supabase.from('messages').insert(messageData)
      if (error) {
        console.error('Error sending message:', error)
      } else {
        setNewMessage("")
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const getRoleGradient = (role: string) => {
    if (role === "dev") return "bg-gradient-to-r from-pink-500 to-purple-600"
    if (role === "booster") return "bg-gradient-to-r from-red-500 to-red-700"
    return "bg-purple-600"
  }

  const getRoleBadge = (role: string) => {
    if (role === "dev") return "DEV"
    if (role === "booster") return "BOOSTER"
    return ""
  }

  const getGameIcon = (game: string) => {
    if (game === "rocket-league-sideswipe") return "/imgs/RL_Sideswipe_Coverart.png"
    if (game === "rocket-league") return "/imgs/KE6nXem.png"
    return "/imgs/Imp/pfp impulse.png"
  }

  const getGameName = (game: string) => {
    if (game === "rocket-league-sideswipe") return "Rocket League Sideswipe"
    if (game === "rocket-league") return "Rocket League"
    return "Game"
  }

  const getRankImage = (rank: string, game: string) => {
    if (!rank) return "/imgs/Imp/pfp impulse.png"

    if (game === "rocket-league") {
      // RL rank images - use available files
      const rlImages: Record<string, string> = {
        "Bronze 1": "/imgs/ranks/rl/Bronze 1 RL.png",
        "Bronze 2": "/imgs/ranks/rl/Bronze 2 RL.png",
        "Bronze 3": "/imgs/ranks/rl/Bronze 3 RL.png",
        "Silver 1": "/imgs/ranks/rl/Silver 1 RL.png",
        "Silver 2": "/imgs/ranks/rl/Silver 2 RL.png",
        "Silver 3": "/imgs/ranks/rl/Silver 3 RL.png",
        "Gold 1": "/imgs/ranks/rl/Gold 1 RL.png",
        "Gold 2": "/imgs/ranks/rl/Gold 2 RL.png",
        "Gold 3": "/imgs/ranks/rl/Gold 3 RL.png",
        "Platinum 1": "/imgs/ranks/rl/Platinum 1 RL.png",
        "Platinum 2": "/imgs/ranks/rl/Platinum 2 RL.png",
        "Platinum 3": "/imgs/ranks/rl/Platinum 3 RL.png",
        "Diamond 1": "/imgs/ranks/rl/Diamond 1 RL.png",
        "Diamond 2": "/imgs/ranks/rl/Diamond 2 RL.png",
        "Diamond 3": "/imgs/ranks/rl/Diamond 3 RL.png",
        "Champion 1": "/imgs/ranks/rl/Champion 1 RL.png",
        "Champion 2": "/imgs/ranks/rl/Champion 2 RL.png",
        "Champion 3": "/imgs/ranks/rl/Champion 3 RL.png",
        "Grand Champion": "/imgs/ranks/rl/Grand Champion 1 RL.png",
        "Grand Champion 1": "/imgs/ranks/rl/GC 1 RL.png",
        "Grand Champion 2": "/imgs/ranks/rl/GC 2 RL.png",
        "Grand Champion 3": "/imgs/ranks/rl/GC 3 RL.png",
        "SSL": "/imgs/ranks/rl/SSL RL.png",
      }
      return rlImages[rank] || "/imgs/Imp/pfp impulse.png"
    } else {
      // RLSS rank images - use division 5 by default if no division specified
      const rlssImages: Record<string, string> = {
        "Bronze": "/imgs/ranks/rlss/Bronze 5.png",
        "Bronze 1": "/imgs/ranks/rlss/Bronze 1.png",
        "Bronze 2": "/imgs/ranks/rlss/Bronze 2.png",
        "Bronze 3": "/imgs/ranks/rlss/Bronze 3.png",
        "Bronze 4": "/imgs/ranks/rlss/Bronze 4.png",
        "Bronze 5": "/imgs/ranks/rlss/Bronze 5.png",
        "Silver": "/imgs/ranks/rlss/Silver 5.png",
        "Silver 1": "/imgs/ranks/rlss/Silver 1.png",
        "Silver 2": "/imgs/ranks/rlss/Silver 2.png",
        "Silver 3": "/imgs/ranks/rlss/Silver 3.png",
        "Silver 4": "/imgs/ranks/rlss/Silver 4.png",
        "Silver 5": "/imgs/ranks/rlss/Silver 5.png",
        "Gold": "/imgs/ranks/rlss/Gold 5.png",
        "Gold 1": "/imgs/ranks/rlss/Gold 1.png",
        "Gold 2": "/imgs/ranks/rlss/Gold 2.png",
        "Gold 3": "/imgs/ranks/rlss/Gold 3.png",
        "Gold 4": "/imgs/ranks/rlss/Gold 4.png",
        "Gold 5": "/imgs/ranks/rlss/Gold 5.png",
        "Platinum": "/imgs/ranks/rlss/Platinum 5.png",
        "Platinum 1": "/imgs/ranks/rlss/Platinum 1.png",
        "Platinum 2": "/imgs/ranks/rlss/Platinum 2.png",
        "Platinum 3": "/imgs/ranks/rlss/Platinum 3.png",
        "Platinum 4": "/imgs/ranks/rlss/Platinum 4.png",
        "Platinum 5": "/imgs/ranks/rlss/Platinum 5.png",
        "Diamond": "/imgs/ranks/rlss/Diamond 5.png",
        "Diamond 1": "/imgs/ranks/rlss/Diamond 1.png",
        "Diamond 2": "/imgs/ranks/rlss/Diamond 2.png",
        "Diamond 3": "/imgs/ranks/rlss/Diamond 3.png",
        "Diamond 4": "/imgs/ranks/rlss/Diamond 4.png",
        "Diamond 5": "/imgs/ranks/rlss/Diamond 5.png",
        "Champion": "/imgs/ranks/rlss/Champion 5.png",
        "Champion 1": "/imgs/ranks/rlss/Champion 1.png",
        "Champion 2": "/imgs/ranks/rlss/Champion 2.png",
        "Champion 3": "/imgs/ranks/rlss/Champion 3.png",
        "Champion 4": "/imgs/ranks/rlss/Champion 4.png",
        "Champion 5": "/imgs/ranks/rlss/Champion 5.png",
        "Grand Champion": "/imgs/ranks/rlss/GC.png",
      }
      return rlssImages[rank] || "/imgs/Imp/pfp impulse.png"
    }
  }

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white text-2xl font-semibold">Loading...</div>
      </div>
    )
  }

  if (accessDenied) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Access Denied</h1>
          <p className="text-gray-400 mb-6">
            You don't have permission to access this chat. Only the customer who placed the order, boosters, and developers can access this conversation.
          </p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors"
          >
            Return to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Chat Header - Simplified */}
      <div className="h-14 bg-[#111111] border-b border-[#222222] px-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            className="p-2 hover:bg-[#1a1a1a] rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex items-center gap-3">
            {userRole === "booster" || userRole === "dev" ? (
              <>
                <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {session?.user?.name?.[0] || "B"}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{session?.user?.name || "Booster"}</p>
                  <p className="text-gray-400 text-xs">{getRoleBadge(userRole)}</p>
                </div>
              </>
            ) : (
              <>
                <Image
                  src={getGameIcon(game)}
                  alt="Game"
                  width={32}
                  height={32}
                  className="rounded"
                  unoptimized
                />
                <div>
                  <p className="text-white font-semibold text-sm">{getGameName(game)}</p>
                  <p className="text-gray-400 text-xs">Boosting Service</p>
                </div>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
              {unreadCount}
            </span>
          )}
          {userRole !== "customer" && (
            <span className={`px-3 py-1 text-xs font-bold text-white rounded-full ${getRoleGradient(userRole)}`}>
              {getRoleBadge(userRole)}
            </span>
          )}
          <div className="relative">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {session?.user?.name?.[0] || "U"}
            </div>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#111111]" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Boost Progress Sidebar */}
        {(userRole === "booster" || userRole === "dev") && (
          <div className="w-80 bg-[#111111] border-r border-[#222222] p-4 overflow-y-auto">
            <h3 className="text-white font-semibold mb-4">Boost Progress</h3>
            
            <div className="glass rounded-xl p-4 border border-purple-500/20 mb-4">
              <div className="mb-4">
                <p className="text-gray-400 text-sm mb-2">Current Rank</p>
                <div className="flex items-center gap-2">
                  <div className="relative w-12 h-12">
                    <Image
                      src={getRankImage(boostProgress.currentRank, game)}
                      alt={boostProgress.currentRank}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                  <div>
                    <p className="text-white font-medium">{boostProgress.currentRank}</p>
                    <select
                      value={boostProgress.currentDivision}
                      onChange={(e) => setBoostProgress({ ...boostProgress, currentDivision: parseInt(e.target.value) })}
                      className="bg-gray-700 text-white text-xs rounded px-2 py-1 mt-1"
                    >
                      {divisionOptions.map((div) => (
                        <option key={div} value={div}>Div {div}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-400 text-sm mb-2">Progress: {boostProgress.progress}%</p>
                <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-300"
                    style={{ width: `${boostProgress.progress}%` }}
                  />
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-400 text-sm mb-2">Desired Rank</p>
                <div className="flex items-center gap-2">
                  <div className="relative w-12 h-12">
                    <Image
                      src={getRankImage(boostProgress.desiredRank, game)}
                      alt={boostProgress.desiredRank}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                  <p className="text-white font-medium">{boostProgress.desiredRank}</p>
                </div>
              </div>

              {userRole === "booster" && (
                <button
                  onClick={async () => {
                    // Update progress in Supabase
                    if (supabase) {
                      await supabase
                        .from('chats')
                        .update({
                          current_rank: boostProgress.currentRank,
                          current_division: boostProgress.currentDivision,
                          progress: boostProgress.progress,
                        })
                        .eq('chat_id', chatId)
                    }
                    setBoostProgress({ ...boostProgress, progress: Math.min(100, boostProgress.progress + 10) })
                  }}
                  className="w-full btn-primary py-2 text-sm"
                >
                  Update Progress
                </button>
              )}
            </div>
          </div>
        )}

        {/* Messages */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-[#1a1a1a] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-gray-500">Start the conversation</p>
              <p className="text-gray-600 text-sm mt-1">Send a message to begin</p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className={`flex items-start gap-2 p-2 rounded-lg transition-colors ${message.sender === userRole ? "bg-[#1a1a1a]" : "hover:bg-[#111111]"}`}>
                <div className="relative w-8 h-8 flex-shrink-0">
                  {message.senderImage ? (
                    <Image
                      src={message.senderImage}
                      alt={message.senderName || "User"}
                      fill
                      className="rounded-full object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {message.senderName?.[0] || "U"}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`font-semibold text-xs ${getRoleGradient(message.senderRole || "customer")} bg-clip-text text-transparent`}>
                      {message.senderName || (message.sender === "booster" ? "Booster" : message.sender === "dev" ? "Dev" : "Customer")}
                    </span>
                    {getRoleBadge(message.senderRole || "") && (
                      <span className={`px-1.5 py-0.5 text-[10px] font-bold text-white rounded ${getRoleGradient(message.senderRole || "")}`}>
                        {getRoleBadge(message.senderRole || "")}
                      </span>
                    )}
                    <span className="text-gray-500 text-[10px] ml-auto">
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-gray-200 text-sm">{message.text}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Message Input - Simplified */}
      <div className="p-3 bg-[#111111] border-t border-[#222222]">
        <div className="bg-[#1a1a1a] rounded-lg flex items-center px-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Type a message..."
            className="flex-1 bg-transparent text-white px-2 py-2 focus:outline-none text-sm"
          />
          <button
            onClick={handleSendMessage}
            className="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
