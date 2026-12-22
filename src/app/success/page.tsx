"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { supabaseAdmin } from "@/lib/supabase"

function SuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [sessionId, setSessionId] = useState("")
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [logMessage, setLogMessage] = useState("")

  useEffect(() => {
    const fetchChatAndRedirect = async () => {
      const sessionIdParam = searchParams.get("session_id")
      if (!sessionIdParam) {
        setStatus("error")
        return
      }

      setSessionId(sessionIdParam)
      setStatus("success")
      setLogMessage("Searching for chat...")

      // Direct chat ID based on session ID
      const chatId = `chat-${sessionIdParam}`
      console.log("Looking for chat ID:", chatId)

      // Wait for webhook to create the chat
      let retries = 0
      const maxRetries = 15

      while (retries < maxRetries) {
        try {
          if (!supabaseAdmin) {
            console.error("Supabase admin client not configured")
            setLogMessage("Supabase not configured")
            break
          }

          setLogMessage(`Searching for chat... (${retries + 1}/${maxRetries})`)

          // Search for exact chat ID
          const { data: chats, error } = await supabaseAdmin
            .from('chats')
            .select('*')
            .eq('chat_id', chatId)
            .limit(1)

          if (error) {
            console.error("Error fetching chat:", error)
            setLogMessage(`Error: ${error.message}`)
          }

          console.log("Chat search result:", chats, error)

          if (chats && chats.length > 0) {
            const chat = chats[0]
            console.log("Found chat:", chat)
            setLogMessage("Chat found! Redirecting...")

            // Redirect to the chat page
            setTimeout(() => {
              router.push(`/chat/${chat.chat_id}`)
            }, 1000)
            return
          }

          // Wait 1 second before retrying
          await new Promise(resolve => setTimeout(resolve, 1000))
          retries++
        } catch (error) {
          console.error("Error fetching chat:", error)
          setLogMessage(`Error: ${error}`)
          retries++
        }
      }

      // If no chat found after retries, redirect to my-chats
      console.log("No chat found after retries, redirecting to my-chats")
      setLogMessage("No chat found. Redirecting to My Chats...")
      setTimeout(() => {
        router.push("/my-chats")
      }, 2000)
    }

    fetchChatAndRedirect()
  }, [searchParams, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>
        <div className="relative z-10 text-white text-2xl font-semibold">Loading...</div>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>
        <div className="relative z-10 text-center">
          <h1 className="text-4xl font-bold text-red-500 mb-4">Payment Failed</h1>
          <p className="text-white mb-6">Could not verify your payment</p>
          <button
            onClick={() => router.push("/")}
            className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-all"
          >
            Return to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl p-12 max-w-lg w-full border border-green-500/30 shadow-2xl shadow-green-500/20 text-center">
          <div className="w-24 h-24 bg-green-500 rounded-full mx-auto mb-6 flex items-center justify-center">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 mb-4">
            Payment Successful!
          </h1>
          <p className="text-gray-300 mb-8">
            Thank you for your purchase. Redirecting to chat with your booster...
          </p>
          <div className="bg-gray-800/50 rounded-xl p-4 mb-6">
            <p className="text-gray-400 text-sm">Session ID</p>
            <p className="text-white font-mono text-xs">{sessionId}</p>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-4 mb-6">
            <p className="text-gray-400 text-sm">Status</p>
            <p className="text-white font-mono text-xs">{logMessage}</p>
          </div>
          <div className="animate-pulse">
            <p className="text-purple-400">Please wait...</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>
        <div className="relative z-10 text-white text-2xl font-semibold">Loading...</div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  )
}
