"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

export default function SupportChatButton() {
  const { status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const openChat = async () => {
    if (status === "unauthenticated") {
      router.push("/")
      return
    }
    setLoading(true)
    try {
      const response = await fetch("/api/support-chat")
      const data = await response.json()
      if (response.ok && data.chatId) {
        router.push(`/chat/${data.chatId}`)
      } else {
        alert("Could not open support chat. Please try again.")
        setLoading(false)
      }
    } catch {
      alert("Could not open support chat. Please try again.")
      setLoading(false)
    }
  }

  return (
    <button
      onClick={openChat}
      disabled={loading}
      className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 text-white rounded-lg font-semibold transition-colors"
    >
      {loading ? "Opening..." : "Open Support Chat"}
    </button>
  )
}
