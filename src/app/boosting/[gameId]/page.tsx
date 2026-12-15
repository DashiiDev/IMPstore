"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"

interface GameData {
  id: string
  name: string
  ranks: Array<{
    name: string
    image: string
    emoji: string
  }>
}

const prices = {
  "1v1": {
    Bronze: 20,
    Silver: 18,
    Gold: 16,
    Platinum: 14,
    Diamond: 12,
    Champion: 7,
    GC: 15,
    SSL: 20,
  },
  "2v2": {
    Bronze: 16,
    Silver: 14,
    Gold: 12,
    Platinum: 10,
    Diamond: 8,
    Champion: 6,
    GC: 12,
    SSL: 15,
  },
  "Hoops": {
    Bronze: 14,
    Silver: 12,
    Gold: 10,
    Platinum: 8,
    Diamond: 6,
    Champion: 4,
    GC: 10,
    SSL: 12,
  },
}

// RLSS Specific Prices
const rlssPrices = {
  "1s": {
    "Bronze": { "Silver": 0, "Gold": 0, "Platinum": 6, "Diamond": 8, "Champion": 13, "GC": 20 },
    "Silver": { "Gold": 0, "Platinum": 4, "Diamond": 6, "Champion": 11, "GC": 18 },
    "Gold": { "Platinum": 2, "Diamond": 4, "Champion": 9, "GC": 16 },
    "Platinum": { "Diamond": 2, "Champion": 7, "GC": 14 },
    "Diamond": { "Champion": 5, "GC": 12 },
    "Champion": { "GC": 7 },
  },
  "2s": {
    "Bronze": { "Silver": 0, "Gold": 0, "Platinum": 4, "Diamond": 6, "Champion": 10, "GC": 16 },
    "Silver": { "Gold": 0, "Platinum": 4, "Diamond": 6, "Champion": 8, "GC": 14 },
    "Gold": { "Platinum": 2, "Diamond": 4, "Champion": 6, "GC": 12 },
    "Platinum": { "Diamond": 2, "Champion": 4, "GC": 10 },
    "Diamond": { "Champion": 2, "GC": 8 },
    "Champion": { "GC": 6 },
  },
  "Hoops": {
    "Bronze": { "Silver": 0, "Gold": 0, "Platinum": 4, "Diamond": 6, "Champion": 8, "GC": 14 },
    "Silver": { "Gold": 0, "Platinum": 4, "Diamond": 6, "Champion": 8, "GC": 12 },
    "Gold": { "Platinum": 2, "Diamond": 4, "Champion": 6, "GC": 10 },
    "Platinum": { "Diamond": 2, "Champion": 4, "GC": 8 },
    "Diamond": { "Champion": 2, "GC": 6 },
    "Champion": { "GC": 4 },
  },
}

const extraServices = {
  "No extra service": 0,
  "Top 50 Mundial": 30,
  "Top 10 Mundial": 40,
  "Top 1 Mundial": 75,
  "Play with Booster": 6,
}

const gamesData: Record<string, GameData> = {
  "rocket-league": {
    id: "rocket-league",
    name: "Rocket League",
    ranks: [
      { name: "Bronze 1", image: "/imgs/ranks/rl/Bronze 1 RL.png", emoji: "🥉" },
      { name: "Bronze 2", image: "/imgs/ranks/rl/Bronze 2 RL.png", emoji: "🥉" },
      { name: "Bronze 3", image: "/imgs/ranks/rl/Bronze 3 RL.png", emoji: "🥉" },
      { name: "Silver 1", image: "/imgs/ranks/rl/Silver 1 RL.png", emoji: "🥈" },
      { name: "Silver 2", image: "/imgs/ranks/rl/Silver 2 RL.png", emoji: "🥈" },
      { name: "Silver 3", image: "/imgs/ranks/rl/Silver 3 RL.png", emoji: "🥈" },
      { name: "Gold 1", image: "/imgs/ranks/rl/Gold 1 RL.png", emoji: "🥇" },
      { name: "Gold 2", image: "/imgs/ranks/rl/Gold 2 RL.png", emoji: "🥇" },
      { name: "Gold 3", image: "/imgs/ranks/rl/Gold 3 RL.png", emoji: "🥇" },
      { name: "Platinum 1", image: "/imgs/ranks/rl/Platinum 1 RL.png", emoji: "💎" },
      { name: "Platinum 2", image: "/imgs/ranks/rl/Platinum 2 RL.png", emoji: "💎" },
      { name: "Platinum 3", image: "/imgs/ranks/rl/Platinum 3 RL.png", emoji: "💎" },
      { name: "Diamond 1", image: "/imgs/ranks/rl/Diamond 1 RL.png", emoji: "💠" },
      { name: "Diamond 2", image: "/imgs/ranks/rl/Diamond 2 RL.png", emoji: "💠" },
      { name: "Diamond 3", image: "/imgs/ranks/rl/Diamond 3 RL.png", emoji: "💠" },
      { name: "Champion 1", image: "/imgs/ranks/rl/Champion 1 RL.png", emoji: "🏆" },
      { name: "Champion 2", image: "/imgs/ranks/rl/Champion 2 RL.png", emoji: "🏆" },
      { name: "Champion 3", image: "/imgs/ranks/rl/Champion 3 RL.png", emoji: "🏆" },
      { name: "GC 1", image: "/imgs/ranks/rl/GC 1 RL.png", emoji: "👑" },
      { name: "GC 2", image: "/imgs/ranks/rl/GC 2 RL.png", emoji: "👑" },
      { name: "GC 3", image: "/imgs/ranks/rl/GC 3 RL.png", emoji: "👑" },
      { name: "SSL", image: "/imgs/ranks/rl/SSL RL.png", emoji: "🏅" },
    ]
  },
  "rocket-league-sideswipe": {
    id: "rocket-league-sideswipe",
    name: "Rocket League Sideswipe",
    ranks: [
      { name: "Bronze 1", image: "/imgs/ranks/rlss/Bronze 1.png", emoji: "🥉" },
      { name: "Bronze 2", image: "/imgs/ranks/rlss/Bronze 2.png", emoji: "🥉" },
      { name: "Bronze 3", image: "/imgs/ranks/rlss/Bronze 3.png", emoji: "🥉" },
      { name: "Bronze 4", image: "/imgs/ranks/rlss/Bronze 4.png", emoji: "🥉" },
      { name: "Bronze 5", image: "/imgs/ranks/rlss/Bronze 5.png", emoji: "🥉" },
      { name: "Silver 1", image: "/imgs/ranks/rlss/Silver 1.png", emoji: "🥈" },
      { name: "Silver 2", image: "/imgs/ranks/rlss/Silver 2.png", emoji: "🥈" },
      { name: "Silver 3", image: "/imgs/ranks/rlss/Silver 3.png", emoji: "🥈" },
      { name: "Silver 4", image: "/imgs/ranks/rlss/Silver 4.png", emoji: "🥈" },
      { name: "Silver 5", image: "/imgs/ranks/rlss/Silver 5.png", emoji: "🥈" },
      { name: "Gold 1", image: "/imgs/ranks/rlss/Gold 1.png", emoji: "🥇" },
      { name: "Gold 2", image: "/imgs/ranks/rlss/Gold 2.png", emoji: "🥇" },
      { name: "Gold 3", image: "/imgs/ranks/rlss/Gold 3.png", emoji: "🥇" },
      { name: "Gold 4", image: "/imgs/ranks/rlss/Gold 4.png", emoji: "🥇" },
      { name: "Gold 5", image: "/imgs/ranks/rlss/Gold 5.png", emoji: "🥇" },
      { name: "Platinum 1", image: "/imgs/ranks/rlss/Platinum 1.png", emoji: "💎" },
      { name: "Platinum 2", image: "/imgs/ranks/rlss/Platinum 2.png", emoji: "💎" },
      { name: "Platinum 3", image: "/imgs/ranks/rlss/Platinum 3.png", emoji: "💎" },
      { name: "Platinum 4", image: "/imgs/ranks/rlss/Platinum 4.png", emoji: "💎" },
      { name: "Platinum 5", image: "/imgs/ranks/rlss/Platinum 5.png", emoji: "💎" },
      { name: "Diamond 1", image: "/imgs/ranks/rlss/Diamond 1.png", emoji: "💠" },
      { name: "Diamond 2", image: "/imgs/ranks/rlss/Diamond 2.png", emoji: "💠" },
      { name: "Diamond 3", image: "/imgs/ranks/rlss/Diamond 3.png", emoji: "💠" },
      { name: "Diamond 4", image: "/imgs/ranks/rlss/Diamond 4.png", emoji: "💠" },
      { name: "Diamond 5", image: "/imgs/ranks/rlss/Diamond 5.png", emoji: "💠" },
      { name: "Champion 1", image: "/imgs/ranks/rlss/Champion 1.png", emoji: "🏆" },
      { name: "Champion 2", image: "/imgs/ranks/rlss/Champion 2.png", emoji: "🏆" },
      { name: "Champion 3", image: "/imgs/ranks/rlss/Champion 3.png", emoji: "🏆" },
      { name: "Champion 4", image: "/imgs/ranks/rlss/Champion 4.png", emoji: "🏆" },
      { name: "Champion 5", image: "/imgs/ranks/rlss/Champion 5.png", emoji: "🏆" },
      { name: "GC", image: "/imgs/ranks/rlss/GC.png", emoji: "👑" },
    ]
  }
}

const currentRanks = (gameId: string) => {
  const ranks = gamesData[gameId]?.ranks || []
  
  // For RLSS, show only the summarized ranks (Bronze V, Silver V, Gold V, Platinum V, Diamond V, Champion V)
  if (gameId === "rocket-league-sideswipe") {
    const summarizedRanks = [
      "Bronze 5",
      "Silver 5",
      "Gold 5",
      "Platinum 5",
      "Diamond 5",
      "Champion 5",
    ]
    return ranks.filter(rank => summarizedRanks.includes(rank.name))
  }
  
  // For RL, show all ranks except GC and SSL
  return ranks.filter(rank => !rank.name.includes("GC") && !rank.name.includes("SSL"))
}

const desiredRanks = (gameId: string) => {
  const ranks = gamesData[gameId]?.ranks || []
  
  // For RLSS, show only the summarized ranks plus GC
  if (gameId === "rocket-league-sideswipe") {
    const summarizedRanks = [
      "Bronze 5",
      "Silver 5",
      "Gold 5",
      "Platinum 5",
      "Diamond 5",
      "Champion 5",
      "GC",
    ]
    return ranks.filter(rank => summarizedRanks.includes(rank.name))
  }
  
  // For RL, show all ranks
  return ranks
}

export default function BoostingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const gameId = params.gameId as string

  const game = gamesData[gameId]

  const [currentRank, setCurrentRank] = useState("")
  const [desiredRank, setDesiredRank] = useState("")
  const [currentDivision, setCurrentDivision] = useState(1)
  const [currentProgress, setCurrentProgress] = useState(0)
  const [mode, setMode] = useState(gameId === "rocket-league-sideswipe" ? "1s" : "1v1")
  const [selectedExtra, setSelectedExtra] = useState<string>("")
  const [showModeSelection, setShowModeSelection] = useState(false)
  const [step, setStep] = useState<"rank" | "mode" | "extras" | "checkout">("rank")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
    }
  }, [status, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-2xl font-semibold mb-4">Game not found</p>
          <button
            onClick={() => router.push("/")}
            className="btn-secondary"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  const calculatePrice = () => {
    if (!currentRank || !desiredRank) return 0

    // Use RLSS specific pricing for RLSS
    if (gameId === "rocket-league-sideswipe") {
      const currentBaseRank = currentRank.split(" ")[0] // Bronze, Silver, etc.
      const desiredBaseRank = desiredRank.split(" ")[0] // Bronze, Silver, etc.
      
      const modePrices = rlssPrices[mode as keyof typeof rlssPrices]
      const rankPrices = modePrices[currentBaseRank as keyof typeof modePrices]
      
      if (!rankPrices) return 0
      
      const price = rankPrices[desiredBaseRank as keyof typeof rankPrices] || 0
      
      // Add 25% for Play with Booster
      const duoExtra = selectedExtra === "Play with Booster" ? price * 0.25 : 0
      
      return price + duoExtra
    }

    // Use regular pricing for RL
    const rankOrder = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion", "GC", "SSL"]
    
    const currentBaseRank = currentRank.split(" ")[0]
    const desiredBaseRank = desiredRank.split(" ")[0]

    const currentIndex = rankOrder.indexOf(currentBaseRank)
    const desiredIndex = rankOrder.indexOf(desiredBaseRank)

    if (currentIndex === -1 || desiredIndex === -1 || currentIndex >= desiredIndex) {
      return 0
    }

    let basePrice = 0
    for (let i = currentIndex; i < desiredIndex; i++) {
      const modePrices = prices[mode as keyof typeof prices]
      const rankName = rankOrder[i]
      const rankPrice = modePrices[rankName as keyof typeof modePrices]
      basePrice += rankPrice
    }

    const extrasPrice = selectedExtra ? extraServices[selectedExtra as keyof typeof extraServices] : 0
    return basePrice + extrasPrice
  }

  const totalPrice = calculatePrice()

  const handlePurchase = async () => {
    try {
      localStorage.setItem("boostingDetails", JSON.stringify({
        currentRank,
        desiredRank,
        currentDivision,
        currentProgress,
        mode,
        game: gameId,
      }))

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: totalPrice,
          boostingDetails: {
            serviceName: `${game.name} Boosting`,
            description: `Boost from ${currentRank} (Div ${currentDivision}, ${currentProgress}%) to ${desiredRank} in ${mode} mode${selectedExtra ? ` with ${selectedExtra}` : ""}`,
            gameId: gameId,
            currentRank,
            desiredRank,
            currentDivision,
            currentProgress,
            mode,
            extraService: selectedExtra,
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || "Failed to create checkout session")
        return
      }

      const { sessionId } = data
      const stripe = (window as any).Stripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
      const { error } = await stripe.redirectToCheckout({ sessionId })
      
      if (error) {
        alert(error.message || "Failed to redirect to checkout")
      }
    } catch (error) {
      alert("Failed to initiate checkout")
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm font-medium">Back</span>
          </button>

          <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            {game.name}
          </h1>

          <div className="w-20" />
        </div>
      </header>

      {/* Progress Steps */}
      <div className="fixed top-20 left-0 right-0 z-40 glass">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-center gap-2">
            {["rank", "mode", "extras", "checkout"].map((s, index) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                  step === s ? "bg-purple-600 text-white" : step === "checkout" && index < 3 ? "bg-green-600 text-white" : "bg-gray-700 text-gray-400"
                }`}>
                  {index + 1}
                </div>
                {index < 3 && (
                  <div className={`w-12 h-1 rounded-full transition-all ${
                    step === "checkout" || (index + 1) <= ["rank", "mode", "extras", "checkout"].indexOf(step) ? "bg-purple-600" : "bg-gray-700"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="pt-36 pb-24 px-4">
        <div className="container mx-auto max-w-4xl">
          {step === "rank" && (
            <div className="space-y-8">
              {/* Current Rank */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Your Current Rank</h3>
                <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                  {currentRanks(gameId).map((rank) => (
                    <button
                      key={rank.name}
                      onClick={() => setCurrentRank(rank.name)}
                      className={`rank-card p-3 ${currentRank === rank.name ? 'selected' : ''}`}
                    >
                      <div className="relative w-full aspect-square mb-2">
                        <Image
                          src={rank.image}
                          alt={rank.name}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                      <p className="text-xs text-white text-center">{rank.name}</p>
                    </button>
                  ))}
                </div>

                {currentRank && gameId === "rocket-league" && (
                  <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div>
                      <label className="text-gray-400 text-sm mb-2 block">Division</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((div) => (
                          <button
                            key={div}
                            onClick={() => setCurrentDivision(div)}
                            className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                              currentDivision === div
                                ? "bg-purple-600 text-white"
                                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                            }`}
                          >
                            {div}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-gray-400 text-sm mb-2 block">Progress: {currentProgress}%</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={currentProgress}
                        onChange={(e) => setCurrentProgress(Number(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Desired Rank */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">Desired Rank</h3>
                <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                  {desiredRanks(gameId).map((rank) => (
                    <button
                      key={rank.name}
                      onClick={() => setDesiredRank(rank.name)}
                      className={`rank-card p-3 ${desiredRank === rank.name ? 'selected' : ''}`}
                    >
                      <div className="relative w-full aspect-square mb-2">
                        <Image
                          src={rank.image}
                          alt={rank.name}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                      <p className="text-xs text-white text-center">{rank.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              {currentRank && desiredRank && (
                <div className="text-center">
                  <button
                    onClick={() => setStep("mode")}
                    className="btn-primary"
                  >
                    Continue
                  </button>
                </div>
              )}
            </div>
          )}

          {step === "mode" && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-white text-center">Select Game Mode</h3>
              <div className="grid grid-cols-3 gap-4">
                {(gameId === "rocket-league-sideswipe" ? ["1s", "2s", "Hoops"] : ["1v1", "2v2", "Hoops"]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`rank-card p-6 ${mode === m ? 'selected' : ''}`}
                  >
                    <p className="text-2xl font-bold text-white mb-2">{m}</p>
                    <p className="text-gray-400 text-sm">
                      {gameId === "rocket-league-sideswipe" ? "RLSS Mode" : "RL Mode"}
                    </p>
                  </button>
                ))}
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => setStep("rank")}
                  className="btn-secondary"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep("extras")}
                  className="btn-primary"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === "extras" && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-white text-center">Extra Services (Optional)</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(extraServices)
                  .filter(([service]) => {
                    // For RLSS, show Play with Booster for all modes
                    if (gameId === "rocket-league-sideswipe") return true
                    // For RL, only show Play with Booster for 1v1
                    return service !== "Play with Booster" || mode === "1v1"
                  })
                  .map(([service, price]) => (
                    <button
                      key={service}
                      onClick={() => setSelectedExtra(service === selectedExtra ? "" : service)}
                      className={`rank-card p-4 ${selectedExtra === service ? 'selected' : ''}`}
                    >
                      <p className="text-white font-semibold text-center text-sm mb-2">{service}</p>
                      <p className="text-purple-300 font-bold text-lg">
                        {service === "Play with Booster" && gameId === "rocket-league-sideswipe" 
                          ? "+25%" 
                          : `$${price}`
                        }
                      </p>
                    </button>
                  ))}
              </div>

              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => setStep("mode")}
                  className="btn-secondary"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep("checkout")}
                  className="btn-primary"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === "checkout" && (
            <div className="space-y-6">
              <div className="glass rounded-2xl p-8">
                <h3 className="text-2xl font-bold text-white mb-6">Order Summary</h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Game</span>
                    <span className="text-white">{game.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">From</span>
                    <span className="text-white">{currentRank} (Div {currentDivision}, {currentProgress}%)</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">To</span>
                    <span className="text-white">{desiredRank}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Mode</span>
                    <span className="text-white">{mode}</span>
                  </div>
                  {selectedExtra && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Extra</span>
                      <span className="text-white">{selectedExtra}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-700 pt-6">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-2xl font-bold text-white">Total</span>
                    <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                      ${totalPrice}
                    </span>
                  </div>

                  <button
                    onClick={handlePurchase}
                    disabled={totalPrice === 0}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Complete Purchase
                  </button>
                </div>
              </div>

              <div className="text-center">
                <button
                  onClick={() => setStep("extras")}
                  className="btn-secondary"
                >
                  Back
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
