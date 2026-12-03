"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { supabase } from "@/lib/supabase"
import { getRankImage } from "@/lib/ranks"

interface CompletedOrder {
  id: string
  customerName: string
  game: string
  initialRank: string
  finalRank: string
  finalDivision: number
  progress: number
  completedAt: Date
}

export default function AdminPanel() {
  const { data: session } = useSession()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [completedOrders, setCompletedOrders] = useState<CompletedOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const devStatus = localStorage.getItem("isDev")
    if (devStatus !== "true") {
      router.push("/")
    } else {
      setIsAdmin(true)
    }
  }, [router])

  useEffect(() => {
    if (!supabase || !isAdmin) return

    loadCompletedOrders()
    
    const channel = supabase
      .channel('completed-orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chats' }, () => loadCompletedOrders())
      .subscribe()

    return () => {
      if (supabase) supabase.removeChannel(channel)
    }
  }, [isAdmin])

  const loadCompletedOrders = async () => {
    if (!supabase) return

    setIsLoading(true)
    try {
      const { data: chatsData } = await supabase
        .from('chats')
        .select('*')
        .eq('status', 'completed')
        .order('created_at', { ascending: false })

      if (chatsData) {
        const orders: CompletedOrder[] = chatsData.map(chat => ({
          id: chat.chat_id,
          customerName: chat.customer_name || "Customer",
          game: chat.game,
          initialRank: chat.initial_rank || "",
          finalRank: chat.final_rank || "",
          finalDivision: chat.final_division || 1,
          progress: 100,
          completedAt: new Date(chat.created_at),
        }))
        setCompletedOrders(orders)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white text-2xl font-semibold">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <div className="h-14 bg-[#111111] border-b border-[#222222] px-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/")} className="text-gray-400 hover:text-white transition-colors">
            ← Back
          </button>
          <h1 className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700 font-bold text-xl">
            ADMIN PANEL
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm">
            ⚡
          </div>
          <span className="text-white font-semibold text-sm">{session?.user?.name}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Impulsos Concluídos</h2>
        
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : completedOrders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Nenhum impulso concluído ainda</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedOrders.map((order) => (
              <div key={order.id} className="bg-[#111111] rounded-2xl p-6 border border-[#222222]">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {order.customerName[0]}
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{order.customerName}</p>
                      <p className="text-gray-400 text-xs">{order.game === "rocket-league-sideswipe" ? "RLSS" : "RL"}</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-green-600 text-white text-xs font-bold rounded-full">
                    COMPLETED
                  </span>
                </div>

                {/* Before and After */}
                <div className="flex items-center justify-between gap-4 mb-4">
                  {/* Before */}
                  <div className="flex-1 text-center">
                    <p className="text-gray-400 text-xs mb-2">ANTES</p>
                    <div className="bg-[#1a1a1a] rounded-xl p-3 border border-[#404249]">
                      <div className="w-16 h-16 mx-auto mb-2 relative">
                        {order.initialRank && (
                          <Image
                            src={getRankImage(order.initialRank, order.game)}
                            alt={order.initialRank}
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        )}
                      </div>
                      <p className="text-white font-semibold text-xs">{order.initialRank}</p>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex-shrink-0">
                    <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>

                  {/* After */}
                  <div className="flex-1 text-center">
                    <p className="text-gray-400 text-xs mb-2">DEPOIS</p>
                    <div className="bg-[#1a1a1a] rounded-xl p-3 border border-green-500/50">
                      <div className="w-16 h-16 mx-auto mb-2 relative">
                        {order.finalRank && (
                          <Image
                            src={getRankImage(order.finalRank, order.game)}
                            alt={order.finalRank}
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        )}
                      </div>
                      <p className="text-green-400 font-semibold text-xs">{order.finalRank}</p>
                      <p className="text-gray-500 text-xs">Div {order.finalDivision}</p>
                    </div>
                  </div>
                </div>

                {/* Progress */}
                <div className="bg-[#1a1a1a] rounded-xl p-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400 text-xs">Progresso</span>
                    <span className="text-white font-bold text-sm">{order.progress}%</span>
                  </div>
                  <div className="h-2 bg-[#2b2d31] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-600 to-green-600"
                      style={{ width: `${order.progress}%` }}
                    />
                  </div>
                </div>

                {/* View Details Button */}
                <button
                  onClick={() => router.push(`/boosting-status/${order.id}?game=${order.game}`)}
                  className="w-full mt-4 py-2 bg-[#404249] hover:bg-[#4f545c] text-white rounded-lg font-semibold transition-colors text-sm"
                >
                  Ver Detalhes
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
