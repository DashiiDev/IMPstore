"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { signIn, useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { FadeIn, ScaleIn, StaggerContainer, StaggerItem, HoverCard, AnimatedButton, FloatingBackground } from "@/components/Animations"

export default function Home() {
  const { data: session } = useSession()
  const router = useRouter()
  const [showLoginModal, setShowLoginModal] = useState(false)

  const games = [
    {
      id: "rocket-league",
      name: "Rocket League",
      image: "/imgs/jogos/rocket_league_steam_d94b86b9da.png",
      description: "PC & Console"
    },
    {
      id: "rocket-league-sideswipe",
      name: "Rocket League Sideswipe",
      image: "/imgs/jogos/rlss-wide_2560x1440-12012d8c7119d135c1f5894ac2b0de07.png",
      description: "Mobile"
    }
  ]

  const handleGameClick = (gameId: string) => {
    if (!session) {
      setShowLoginModal(true)
      return
    }
    router.push(`/boosting/${gameId}`)
  }

  const handleLogin = (provider: string) => {
    signIn(provider, { callbackUrl: "/" })
  }

  return (
    <div className="min-h-screen pt-20 relative">
      <FloatingBackground />
      {/* Hero Section */}
      <section className="py-12 md:py-24 px-4 relative z-10">
        <div className="container mx-auto text-center max-w-4xl">
          <FadeIn>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-4 md:mb-6">
              Professional <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Boosting</span>
            </h1>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="text-sm sm:text-base md:text-xl text-gray-400 mb-8 md:mb-12 px-2">
              Fast, secure, and guaranteed results for Rocket League and Rocket League Sideswipe
            </p>
          </FadeIn>

          {/* Features */}
          <StaggerContainer className="flex justify-center gap-4 md:gap-6 flex-wrap mb-12 md:mb-16">
            <StaggerItem>
              <div className="flex items-center gap-2 text-gray-300">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-xs sm:text-sm">100% Secure</span>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="flex items-center gap-2 text-gray-300">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <span className="text-xs sm:text-sm">Fast Delivery</span>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="flex items-center gap-2 text-gray-300">
                <div className="w-2 h-2 bg-purple-500 rounded-full" />
                <span className="text-xs sm:text-sm">No Ban Risk</span>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* Games Section */}
      <section className="py-8 md:py-12 px-4 relative z-10">
        <div className="container mx-auto max-w-5xl">
          <StaggerContainer className="grid md:grid-cols-2 gap-4 md:gap-8">
            {games.map((game, index) => (
              <StaggerItem key={game.id}>
                <HoverCard
                  onClick={() => handleGameClick(game.id)}
                  className={`relative rounded-2xl overflow-hidden cursor-pointer group ${
                    session ? '' : 'opacity-50'
                  }`}
                >
                  <div className={`relative h-48 sm:h-64 md:h-80 transition-all duration-200 ease-out ${session ? '' : 'grayscale'}`}>
                    <Image
                      src={game.image}
                      alt={game.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    {/* Glow Effect on Hover */}
                    <div className={`absolute inset-0 border-2 border-transparent rounded-2xl transition-all duration-200 ease-out ${
                      session ? 'group-hover:border-purple-500/40 group-hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]' : ''
                    }`} />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-1 md:mb-2">{game.name}</h3>
                    <p className="text-gray-400 text-xs sm:text-sm mb-2 md:mb-4">{game.description}</p>
                    <span className="inline-block px-3 py-1.5 md:px-4 md:py-2 bg-purple-600 text-white text-xs sm:text-sm rounded-full font-semibold">
                      Boosting
                    </span>
                  </div>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Login Modal */}
      {showLoginModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <ScaleIn>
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
                <AnimatedButton
                  onClick={() => handleLogin("google")}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white hover:bg-gray-100 text-gray-900 rounded-xl font-semibold"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </AnimatedButton>

                <AnimatedButton
                  onClick={() => handleLogin("discord")}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-xl font-semibold"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                  Continue with Discord
                </AnimatedButton>
              </div>
            </div>
          </ScaleIn>
        </motion.div>
      )}
    </div>
  )
}
