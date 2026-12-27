"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"
import { supabase } from "@/lib/supabase"
import { calculateProgress, calculateRLProgress, calculateRLSSProgress, rankOrder, rlRankOrder, rlssRankOrder, getRankImage, normalizeRankName } from "@/lib/ranks"

interface Message {
  id: string
  sender: "customer" | "booster" | "dev"
  text: string
  timestamp: Date
  senderName?: string
  senderImage?: string
  senderRole?: "dev" | "booster" | "customer"
  game?: string
  isProgressUpdate?: boolean
  progressData?: {
    currentRank: string
    desiredRank: string
    percentage: number
  }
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

export default function BoostingStatusPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useParams()
  const orderId = params.orderId as string
  const searchParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
  const game = searchParams.get('game') || 'rocket-league'

  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [userRole, setUserRole] = useState<"dev" | "booster" | "customer">("customer")
  const [orderStatus, setOrderStatus] = useState<"pending" | "active" | "completed">("pending")
  const [progress, setProgress] = useState(0)
  const [currentRank, setCurrentRank] = useState("")
  const [desiredRank, setDesiredRank] = useState("")
  const [initialRank, setInitialRank] = useState("")
  const [currentDivision, setCurrentDivision] = useState(1)
  const [currentProgress, setCurrentProgress] = useState(0)
  const [isChatMinimized, setIsChatMinimized] = useState(false)
  const [showProgressSelector, setShowProgressSelector] = useState(false)
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const [isBooster, setIsBooster] = useState(false)
  const [serviceDescription, setServiceDescription] = useState("")
  const [tournamentProgress, setTournamentProgress] = useState(0)
  const [seasonRewardProgress, setSeasonRewardProgress] = useState(0)
  const [accessState, setAccessState] = useState<"checking" | "ok" | "denied">("checking")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Use correct rank order based on game
  const ranks = game === "rocket-league" ? rlRankOrder : rlssRankOrder

  useEffect(() => {
    // Only run on client
    if (typeof window === 'undefined') return

    // Load boosting details from localStorage
    const boostingDetails = localStorage.getItem("boostingDetails")
    if (boostingDetails) {
      const details = JSON.parse(boostingDetails)
      setCurrentRank(details.currentRank || "")
      setDesiredRank(details.desiredRank || "")
      setInitialRank(details.currentRank || "")
      setCurrentDivision(details.currentDivision || 1)
      setCurrentProgress(details.currentProgress || 0)
      
      // Calculate initial progress with division
      if (details.currentRank && details.desiredRank) {
        const progressFn = game === "rocket-league" ? calculateRLProgress : calculateRLSSProgress
        setProgress(progressFn(details.currentRank, details.currentRank, details.desiredRank, details.currentDivision || 1))
      }
    }

    // Check user role
    const isDev = localStorage.getItem("isDev") === "true"
    const isBoosterLocal = localStorage.getItem("isBooster") === "true"
    
    setIsBooster(isBoosterLocal)
    
    console.log('Role check - isDev:', isDev, 'isBooster:', isBoosterLocal)
    
    const role = isDev ? "dev" : isBoosterLocal ? "booster" : "customer"
    setUserRole(role)
    console.log('Set userRole to:', role)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Verify access permissions before loading any chat data
  useEffect(() => {
    const checkAccess = async () => {
      try {
        const isDev = localStorage.getItem("isDev") === "true"
        const isBoosterLocal = localStorage.getItem("isBooster") === "true"
        const response = await fetch(`/api/chat-access/${orderId}`, {
          headers: {
            'x-is-dev': isDev.toString(),
            'x-is-booster': isBoosterLocal.toString(),
          }
        })
        setAccessState(response.ok ? "ok" : "denied")
      } catch {
        setAccessState("denied")
      }
    }
    checkAccess()
  }, [orderId])

  useEffect(() => {
    if (!supabase || accessState !== "ok") return

    loadMessages()
    
    // Subscribe to new messages in real-time
    const channel = supabase
      .channel(`chat:${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${orderId}`
        },
        (payload) => {
          console.log('New message:', payload)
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
            isProgressUpdate: newMsg.is_progress_update,
            progressData: typeof newMsg.progress_data === 'string' ? JSON.parse(newMsg.progress_data) : newMsg.progress_data,
          }
          
          setMessages(prev => [...prev, message])
          
          if (message.isProgressUpdate && message.progressData) {
            setProgress(message.progressData.percentage)
            setCurrentRank(message.progressData.currentRank)
            setDesiredRank(message.progressData.desiredRank)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chats',
          filter: `chat_id=eq.${orderId}`
        },
        (payload) => {
          console.log('Chat updated:', payload)
          const updatedChat = payload.new as any
          
          // Update progress data from chat with normalization
          if (updatedChat.current_rank) setCurrentRank(normalizeRankName(updatedChat.current_rank))
          if (updatedChat.desired_rank) setDesiredRank(normalizeRankName(updatedChat.desired_rank))
          if (updatedChat.current_division) setCurrentDivision(updatedChat.current_division)
          if (updatedChat.current_progress !== null) setCurrentProgress(updatedChat.current_progress)
          if (updatedChat.initial_rank) setInitialRank(normalizeRankName(updatedChat.initial_rank))
          if (updatedChat.status) setOrderStatus(updatedChat.status)
          if (updatedChat.service_description) setServiceDescription(updatedChat.service_description)
          
          // Recalculate progress with division
          if (updatedChat.initial_rank && updatedChat.current_rank && updatedChat.desired_rank) {
            const progressFn = game === "rocket-league" ? calculateRLProgress : calculateRLSSProgress
            const calculatedProgress = progressFn(
              normalizeRankName(updatedChat.initial_rank),
              normalizeRankName(updatedChat.current_rank),
              normalizeRankName(updatedChat.desired_rank),
              updatedChat.current_division || 1
            )
            setProgress(calculatedProgress)
          }
        }
      )
      .subscribe((status) => {
        console.log('Subscription status:', status)
      })

    return () => {
      console.log('Unsubscribing...')
      if (supabase) supabase.removeChannel(channel)
    }
  }, [orderId, game, accessState])

  const loadMessages = async () => {
    if (!supabase) return

    try {
      console.log('Loading chat for:', orderId)
      
      const { data: existingChat, error: chatError } = await supabase
        .from('chats')
        .select('*')
        .eq('chat_id', orderId)
        .maybeSingle()

      console.log('Existing chat:', existingChat, 'Error:', chatError)

      if (existingChat) {
        setOrderStatus(existingChat.status as "pending" | "active" | "completed")
        // Load progress data from chat with normalization
        if (existingChat.current_rank) setCurrentRank(normalizeRankName(existingChat.current_rank))
        if (existingChat.desired_rank) setDesiredRank(normalizeRankName(existingChat.desired_rank))
        if (existingChat.current_division) setCurrentDivision(existingChat.current_division)
        if (existingChat.current_progress !== null) setCurrentProgress(existingChat.current_progress)
        if (existingChat.initial_rank) setInitialRank(normalizeRankName(existingChat.initial_rank))
        if (existingChat.service_description) setServiceDescription(existingChat.service_description)
        
        // Calculate progress if we have all data
        if (existingChat.initial_rank && existingChat.current_rank && existingChat.desired_rank) {
          const progressFn = game === "rocket-league" ? calculateRLProgress : calculateRLSSProgress
          const calculatedProgress = progressFn(
            normalizeRankName(existingChat.initial_rank),
            normalizeRankName(existingChat.current_rank),
            normalizeRankName(existingChat.desired_rank)
          )
          setProgress(calculatedProgress)
        }
      } else {
        // Create chat if it doesn't exist
        console.log('Creating new chat...')
        const boostingDetails = localStorage.getItem("boostingDetails")
        const details = boostingDetails ? JSON.parse(boostingDetails) : {}
        
        const { error: createError } = await supabase.from('chats').insert({
          chat_id: orderId,
          game: game,
          status: 'pending',
          current_rank: details.currentRank || "",
          desired_rank: details.desiredRank || "",
          current_division: details.currentDivision || 1,
          current_progress: details.currentProgress || 0,
          initial_rank: details.currentRank || "",
        })
        console.log('Create error:', createError)
        
        if (!createError) {
          setCurrentRank(details.currentRank || "")
          setDesiredRank(details.desiredRank || "")
          setCurrentDivision(details.currentDivision || 1)
          setCurrentProgress(details.currentProgress || 0)
          setInitialRank(details.currentRank || "")
        }
      }

      const { data: messagesData } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', orderId)
        .order('created_at', { ascending: true })

      console.log('Messages:', messagesData)

      if (messagesData) {
        const formattedMessages: Message[] = messagesData.map(msg => ({
          id: msg.id,
          sender: msg.sender as "customer" | "booster" | "dev",
          text: msg.text,
          timestamp: new Date(msg.created_at),
          senderName: msg.sender_name || undefined,
          senderImage: msg.sender_image || undefined,
          senderRole: msg.sender_role as "dev" | "booster" | "customer" | undefined,
          game: game,
          isProgressUpdate: msg.is_progress_update,
          progressData: typeof msg.progress_data === 'string' ? JSON.parse(msg.progress_data) : msg.progress_data,
        }))
        setMessages(formattedMessages)
        
        // Find latest progress update
        const latestProgress = formattedMessages.filter(m => m.isProgressUpdate && m.progressData).pop()
        if (latestProgress && latestProgress.progressData) {
          setProgress(latestProgress.progressData.percentage)
          setCurrentRank(latestProgress.progressData.currentRank)
          setDesiredRank(latestProgress.progressData.desiredRank)
        }
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return
    if (!supabase) return

    const messageData = {
      chat_id: orderId,
      sender: userRole === "customer" ? "customer" : userRole === "booster" ? "booster" : "dev",
      text: newMessage,
      sender_name: session?.user?.name || (userRole === "booster" ? "Booster" : userRole === "dev" ? "Dev" : "Customer"),
      sender_image: session?.user?.image || "",
      sender_role: userRole,
      is_progress_update: false,
    }

    try {
      const { error } = await supabase.from('messages').insert(messageData)
      if (!error) setNewMessage("")
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleAcceptOrder = async () => {
    console.log('handleAcceptOrder called!')
    if (!supabase) {
      console.log('Supabase is null')
      return
    }

    console.log('Accepting order:', orderId)
    
    try {
      const { error } = await supabase.from('chats').update({ status: 'active' }).eq('chat_id', orderId)
      console.log('Update error:', error)
      
      if (!error) {
        setOrderStatus("active")
        console.log('Order accepted successfully')
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleProgressUpdate = async (percentage: number, rank: string, division: number) => {
    if (!supabase) return

    const progressFn = game === "rocket-league" ? calculateRLProgress : calculateRLSSProgress
    const actualProgress = progressFn(initialRank, rank, desiredRank, division)

    // Update chat table
    await supabase.from('chats').update({
      current_rank: rank,
      current_division: division,
      current_progress: actualProgress
    }).eq('chat_id', orderId)

    const messageData = {
      chat_id: orderId,
      sender: "booster",
      text: `Progress updated to ${actualProgress}% - Current rank: ${rank} Div ${division}`,
      sender_name: session?.user?.name || "Booster",
      sender_image: session?.user?.image || "",
      sender_role: "booster",
      is_progress_update: true,
      progress_data: JSON.stringify({
        currentRank: rank,
        desiredRank: desiredRank,
        percentage: actualProgress,
        division: division,
      }),
    }

    try {
      const { error } = await supabase.from('messages').insert(messageData)
      if (!error) {
        setProgress(actualProgress)
        setCurrentRank(rank)
        setCurrentDivision(division)
        setShowProgressSelector(false)
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleCompleteBoost = async () => {
    if (!supabase) return

    try {
      // Update chat status to completed and save final rank
      await supabase.from('chats').update({
        status: 'completed',
        final_rank: currentRank,
        final_division: currentDivision,
        customer_name: session?.user?.name || "Customer"
      }).eq('chat_id', orderId)

      // Send completion message
      const messageData = {
        chat_id: orderId,
        sender: "booster",
        text: `Boost completed! Final rank: ${currentRank} Div ${currentDivision}`,
        sender_name: session?.user?.name || "Booster",
        sender_image: session?.user?.image || "",
        sender_role: "booster",
        is_progress_update: true,
        progress_data: JSON.stringify({
          currentRank: currentRank,
          desiredRank: desiredRank,
          percentage: 100,
          division: currentDivision,
          isCompleted: true,
        }),
      }

      await supabase.from('messages').insert(messageData)
      
      setOrderStatus("completed")
      setShowCompleteModal(false)
    } catch (error) {
      console.error('Error:', error)
    }
  }

  if (accessState === "checking") {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white text-2xl font-semibold">Loading...</div>
      </div>
    )
  }

  if (accessState === "denied") {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Access Denied</h1>
          <p className="text-gray-400 mb-6">
            You don't have permission to view this order. Only the customer who placed the order, boosters, and developers can access it.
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
      {/* Header */}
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
            <Image
              src={getGameIcon(game)}
              alt="Game"
              width={32}
              height={32}
              className="rounded"
              unoptimized
            />
            <div>
              <p className="text-white font-semibold text-sm">{getGameName(game)} Boosting</p>
              <p className="text-gray-400 text-xs">Order #{orderId.slice(0, 8)}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 text-xs font-bold text-white rounded-full ${
            orderStatus === "pending" ? "bg-yellow-600" : 
            orderStatus === "active" ? "bg-green-600" : "bg-gray-600"
          }`}>
            {orderStatus.toUpperCase()}
          </span>
          {userRole !== "customer" && (
            <span className="px-3 py-1 text-xs font-bold text-white rounded-full bg-gradient-to-r from-red-500 to-red-700">
              BOOSTER
            </span>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Progress - Only for booster/dev */}
        {(userRole === "booster" || userRole === "dev") && (
          <div className={`w-96 bg-[#111111] border-r border-[#222222] flex flex-col flex-shrink-0 ${isChatMinimized ? 'hidden' : ''}`}>
            <div className="p-6 overflow-y-auto flex-1">
              <h2 className="text-xl font-bold text-white mb-6">Boost Progress</h2>
            
            {orderStatus === "pending" && (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-yellow-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-yellow-500 font-semibold mb-2">Awaiting Booster</p>
                <p className="text-gray-400 text-sm">Your order is pending until a booster accepts it</p>
                {(userRole === "booster" || userRole === "dev") && (
                  <button
                    onClick={handleAcceptOrder}
                    className="mt-6 px-6 py-3 bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 text-white rounded-lg font-semibold transition-colors"
                  >
                    Accept Order
                  </button>
                )}
              </div>
            )}

            {orderStatus === "active" && (
              <div className="space-y-6">
                {/* Game Title */}
                <div className="text-center">
                  <h3 className="text-lg font-bold text-white mb-2">{getGameName(game)}</h3>
                  <p className="text-gray-400 text-sm">Boost Progress</p>
                </div>

                {/* Progress Bar with Rank Images */}
                <div className="flex items-center gap-4">
                  {/* Current Rank Image */}
                  <div className="flex-shrink-0 w-20 h-20">
                    {currentRank && (
                      <div className="relative w-full h-full">
                        <Image
                          src={getRankImage(currentRank, game)}
                          alt={currentRank}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="flex-1">
                    <div className="h-4 bg-[#1a1a1a] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-center text-white font-bold mt-2">{progress}%</p>
                  </div>

                  {/* Desired Rank Image */}
                  <div className="flex-shrink-0 w-20 h-20">
                    {desiredRank && (
                      <div className="relative w-full h-full">
                        <Image
                          src={getRankImage(desiredRank, game)}
                          alt={desiredRank}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Current Rank Selector */}
                <div className="bg-[#1a1a1a] rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-2">Current Rank</p>
                  <select
                    value={currentRank}
                    onChange={(e) => setCurrentRank(e.target.value)}
                    className="w-full bg-[#2b2d31] text-white px-4 py-3 rounded-lg border border-[#404249] focus:border-purple-500 focus:outline-none mb-2"
                  >
                    {ranks.map(rank => (
                      <option key={rank} value={rank}>{rank}</option>
                    ))}
                  </select>
                  <p className="text-gray-500 text-xs">Div {currentDivision} • {currentProgress}%</p>
                </div>

                {/* Division Selector */}
                <div className="bg-[#1a1a1a] rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-2">Division</p>
                  <select
                    value={currentDivision}
                    onChange={(e) => setCurrentDivision(Number(e.target.value))}
                    className="w-full bg-[#2b2d31] text-white px-4 py-3 rounded-lg border border-[#404249] focus:border-purple-500 focus:outline-none"
                  >
                    {game === "rocket-league" 
                      ? [1, 2, 3, 4].map(div => <option key={div} value={div}>Division {div}</option>)
                      : [1, 2, 3, 4, 5].map(div => <option key={div} value={div}>Division {div}</option>)
                    }
                  </select>
                </div>

                {/* Service Description */}
                {serviceDescription && (
                  <div className="bg-[#1a1a1a] rounded-lg p-4 border border-purple-500/30">
                    <p className="text-gray-400 text-sm mb-2">Service</p>
                    <p className="text-white font-semibold text-lg">{serviceDescription}</p>
                  </div>
                )}

                {/* Desired Rank */}
                <div className="bg-[#1a1a1a] rounded-lg p-4">
                  <p className="text-gray-400 text-sm mb-2">Desired Rank</p>
                  <p className="text-green-400 font-semibold text-lg">{desiredRank || "Not set"}</p>
                </div>

                {(userRole === "booster" || userRole === "dev") && (
                  <div className="space-y-2">
                    <button
                      onClick={() => handleProgressUpdate(progress, currentRank, currentDivision)}
                      className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-semibold transition-colors"
                    >
                      Update Progress
                    </button>
                    {orderStatus === "active" && (
                      <button
                        onClick={() => setShowCompleteModal(true)}
                        className="w-full py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg font-semibold transition-colors"
                      >
                        Concluir Impulso
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {orderStatus === "completed" && (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-green-500 font-semibold mb-2">Boost Completed!</p>
                <p className="text-gray-400 text-sm">Your boost has been successfully completed</p>
              </div>
            )}
          </div>
        </div>
        )}

        {/* Right Panel - Chat */}
        <div className={`flex-1 flex flex-col bg-[#111111] ${isChatMinimized ? 'hidden' : ''}`}>
          {/* Chat Header */}
          <div className="h-12 bg-[#111111] border-b border-[#222222] px-4 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-white font-semibold">Chat with Booster</span>
            </div>
            <button
              onClick={() => setIsChatMinimized(!isChatMinimized)}
              className="p-2 hover:bg-[#1a1a1a] rounded-lg transition-colors"
            >
              {isChatMinimized ? (
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[calc(100vh-300px)]">
            {messages.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-500">No messages yet</p>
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
                      <span className="font-semibold text-xs text-white">
                        {message.senderName || (message.sender === "booster" ? "Booster" : message.sender === "dev" ? "Dev" : "Customer")}
                      </span>
                      <span className="text-gray-500 text-[10px] ml-auto">
                        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {message.isProgressUpdate && message.progressData ? (
                      <div className="bg-purple-600/20 border border-purple-600/50 rounded-lg p-3 mt-2">
                        <p className="text-purple-400 text-xs font-semibold mb-1">Progress Update</p>
                        <p className="text-white text-sm">{message.text}</p>
                        <div className="mt-2 h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-600 to-pink-600"
                            style={{ width: `${message.progressData.percentage}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-300 text-sm break-words">{message.text}</p>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-[#222222] flex-shrink-0">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type a message..."
                className="flex-1 bg-[#1a1a1a] text-white px-4 py-2 rounded-lg border border-[#404249] focus:border-purple-500 focus:outline-none"
              />
              <button
                onClick={handleSendMessage}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-semibold transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Boost Modal - Before and After */}
      {showCompleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl">
          <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f0f1a] rounded-3xl p-8 max-w-3xl w-full mx-4 border border-purple-500/30 shadow-2xl shadow-purple-500/20">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white">Concluir Impulso</h3>
              </div>
              <button
                onClick={() => setShowCompleteModal(false)}
                className="text-gray-400 hover:text-white text-3xl transition-colors"
              >
                ×
              </button>
            </div>

            {/* Profile-style Comparison */}
            <div className="bg-[#111111] rounded-2xl p-6 mb-6 border border-[#222222]">
              {/* Profile Header */}
              <div className="flex items-center gap-4 mb-6 pb-4 border-b border-[#222222]">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {session?.user?.name?.[0] || "C"}
                </div>
                <div>
                  <p className="text-white font-bold">{session?.user?.name || "Customer"}</p>
                  <p className="text-gray-400 text-sm">{getGameName(game)} Competitive</p>
                </div>
              </div>

              {/* Ranks Section */}
              <div className="space-y-4">
                <p className="text-gray-400 text-sm font-semibold">COMPETITIVE RANKS</p>
                
                {/* Before and After */}
                <div className="flex items-center justify-between gap-6">
                  {/* Before */}
                  <div className="flex-1">
                    <p className="text-gray-500 text-xs mb-2">RANK INICIAL</p>
                    <div className="bg-[#1a1a1a] rounded-xl p-4 border border-[#404249]">
                      <div className="w-20 h-20 mx-auto mb-3 relative">
                        {initialRank && (
                          <Image
                            src={getRankImage(initialRank, game)}
                            alt={initialRank}
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        )}
                      </div>
                      <p className="text-white font-bold text-center">{initialRank || "Not set"}</p>
                      <p className="text-gray-500 text-xs text-center">Div 1</p>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex-shrink-0 pt-8">
                    <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>

                  {/* After */}
                  <div className="flex-1">
                    <p className="text-gray-500 text-xs mb-2">RANK FINAL</p>
                    <div className="bg-[#1a1a1a] rounded-xl p-4 border-2 border-green-500/50">
                      <div className="w-20 h-20 mx-auto mb-3 relative">
                        {currentRank && (
                          <Image
                            src={getRankImage(currentRank, game)}
                            alt={currentRank}
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        )}
                      </div>
                      <p className="text-green-400 font-bold text-center">{currentRank || "Not set"}</p>
                      <p className="text-gray-500 text-xs text-center">Div {currentDivision}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Summary */}
            <div className="bg-[#111111] rounded-xl p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400 text-sm">Progresso Total</span>
                <span className="text-white font-bold text-lg">{progress}%</span>
              </div>
              <div className="h-4 bg-[#2b2d31] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-600 to-green-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleCompleteBoost}
                className="flex-1 py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl font-bold text-lg transition-colors"
              >
                Confirmar Conclusão
              </button>
              <button
                onClick={() => router.push("/admin")}
                className="flex-1 py-4 bg-[#404249] hover:bg-[#4f545c] text-white rounded-xl font-bold text-lg transition-colors"
              >
                Ver Painel Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
