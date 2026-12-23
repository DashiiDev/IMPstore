"use client"

import { useState } from "react"
import { useSession, signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import SettingsIcon from "./SettingsIcon"
import { motion } from "framer-motion"

export default function Header() {
  const { data: session } = useSession()
  const router = useRouter()
  const [showLoginModal, setShowLoginModal] = useState(false)

  const isBooster = typeof window !== "undefined" && localStorage.getItem("isBooster") === "true"
  const isDev = typeof window !== "undefined" && localStorage.getItem("isDev") === "true"

  const handleLogin = (provider: string) => {
    signIn(provider, { callbackUrl: "/" })
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-[#0B0813]/95 via-purple-900/20 to-[#0B0813]/95 backdrop-blur-xl border-b border-purple-500/20">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          {/* Left Side - Back Button */}
          <motion.button
            onClick={() => router.push("/")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full glass hover:bg-purple-600/30 transition-all duration-300 group"
          >
            <motion.svg
              className="w-5 h-5 text-gray-400 group-hover:text-purple-400 transition-colors"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              whileHover={{ x: -2 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </motion.svg>
            <span className="text-sm font-medium text-gray-400 group-hover:text-white transition-colors duration-300">Voltar</span>
          </motion.button>

          {/* Center - Logo */}
          <motion.button
            onClick={() => router.push("/")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-3 group"
          >
            <motion.div
              className="relative w-10 h-10"
              whileHover={{
                boxShadow: "0 0 30px rgba(168, 85, 247, 0.6)",
              }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Image
                src="/imgs/Imp/pfp impulse.png"
                alt="IMPulse Store"
                fill
                className="rounded-full object-cover"
                unoptimized
              />
            </motion.div>
            <motion.h1
              className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400"
              whileHover={{
                textShadow: "0 0 20px rgba(168, 85, 247, 0.8)",
              }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              Impulse Store
            </motion.h1>
          </motion.button>

          {/* Right Side - Chat, User & Settings */}
          <div className="flex items-center gap-3">
            {session?.user ? (
              <>
                {/* Chat Icon */}
                <motion.button
                  onClick={() => router.push(isBooster || isDev ? "/booster" : "/my-chats")}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative p-2 rounded-full glass hover:bg-purple-600/30 transition-all duration-300 group"
                >
                  <motion.svg
                    className="w-5 h-5 text-gray-400 group-hover:text-purple-400 transition-colors"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    whileHover={{
                      filter: "drop-shadow(0 0 8px rgba(168, 85, 247, 0.8))",
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </motion.svg>
                  <span className="absolute top-0 right-0 w-2 h-2 bg-purple-500 rounded-full badge-pulse"></span>
                </motion.button>

                {/* User Profile */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full glass hover:bg-purple-600/30 transition-all duration-300 cursor-pointer"
                >
                  <motion.div
                    className="relative w-8 h-8 ring-2 ring-purple-500/50 rounded-full"
                    whileHover={{
                      boxShadow: "0 0 20px rgba(168, 85, 247, 0.6)",
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Image
                      src={session.user.image || ""}
                      alt={session.user.name || "User"}
                      fill
                      className="rounded-full object-cover"
                      unoptimized
                    />
                  </motion.div>
                  <motion.span
                    className="text-white text-sm font-medium hidden sm:block text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300"
                    whileHover={{
                      textShadow: "0 0 15px rgba(168, 85, 247, 0.8)",
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {session.user.name}
                  </motion.span>
                </motion.div>
              </>
            ) : (
              <motion.button
                onClick={() => setShowLoginModal(true)}
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: "0 0 25px rgba(168, 85, 247, 0.6)",
                }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary px-6 py-2 text-sm"
              >
                Login
              </motion.button>
            )}
            <SettingsIcon />
          </div>
        </div>
      </header>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass rounded-2xl p-8 max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Login</h3>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <button
                onClick={() => handleLogin("google")}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white hover:bg-gray-100 text-gray-900 rounded-xl transition-colors font-semibold"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </button>

              <button
                onClick={() => handleLogin("discord")}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-xl transition-colors font-semibold"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
                Continue with Discord
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
