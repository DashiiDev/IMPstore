"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

interface RLSSCalculatorProps {
  onPurchase?: (data: any) => void
}

export default function RLSSCalculator({ onPurchase }: RLSSCalculatorProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"rank" | "extras">("rank")
  const [currentRank, setCurrentRank] = useState("")
  const [desiredRank, setDesiredRank] = useState("")
  const [gameMode, setGameMode] = useState("2s")
  const [discordStream, setDiscordStream] = useState(false)
  const [expressPriority, setExpressPriority] = useState(false)
  const [selectedExtra, setSelectedExtra] = useState("")
  const [fixedRankPrice, setFixedRankPrice] = useState(0) // Fixed price from rank boost

  // Generate ranks with divisions 1-5
  const rankNames = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion"]
  const currentRanks = rankNames.flatMap(rank => 
    [1, 2, 3, 4, 5].map(div => `${rank} ${div}`)
  )

  // Desired ranks include Grand Champion
  const desiredRanks = [
    ...rankNames.flatMap(rank => [1, 2, 3, 4, 5].map(div => `${rank} ${div}`)),
    "Grand Champion"
  ]

  const rankImages: Record<string, string> = {
    ...rankNames.flatMap(rank => 
      [1, 2, 3, 4, 5].map(div => ({ [`${rank} ${div}`]: `/imgs/ranks/rlss/${rank} ${div}.png` }))
    ).reduce((acc, obj) => ({ ...acc, ...obj }), {}),
    "Grand Champion": "/imgs/ranks/rlss/GC.png",
  }

  const getRankColor = (rank: string) => {
    if (rank.includes("Bronze")) return "#D4A574"
    if (rank.includes("Silver")) return "#C0C0C0"
    if (rank.includes("Gold")) return "#FFD700"
    if (rank.includes("Platinum")) return "#A8D8EA"
    if (rank.includes("Diamond")) return "#4FC3F7"
    if (rank.includes("Champion")) return "#FF6B35"
    if (rank.includes("Grand Champion")) return "#00FF00"
    return "#FFFFFF"
  }

  // Detailed division prices for 1s mode
  const divisionPrices1s: Record<string, Record<string, number>> = {
    // Platinum divisions
    "Platinum 1": { "Platinum 2": 0.30, "Platinum 3": 0.65, "Platinum 4": 1.05, "Platinum 5": 1.50, "Diamond 1": 2.00 },
    "Platinum 2": { "Platinum 3": 0.35, "Platinum 4": 0.75, "Platinum 5": 1.20, "Diamond 1": 1.70 },
    "Platinum 3": { "Platinum 4": 0.40, "Platinum 5": 0.85, "Diamond 1": 1.35 },
    "Platinum 4": { "Platinum 5": 0.45, "Diamond 1": 0.95 },
    "Platinum 5": { "Diamond 1": 0.50 },
    // Diamond divisions
    "Diamond 1": { "Diamond 2": 0.80, "Diamond 3": 1.70, "Diamond 4": 2.70, "Diamond 5": 3.80, "Champion 1": 5.00 },
    "Diamond 2": { "Diamond 3": 0.90, "Diamond 4": 1.90, "Diamond 5": 3.00, "Champion 1": 4.20 },
    "Diamond 3": { "Diamond 4": 1.00, "Diamond 5": 2.10, "Champion 1": 3.30 },
    "Diamond 4": { "Diamond 5": 1.10, "Champion 1": 2.30 },
    "Diamond 5": { "Champion 1": 1.20 },
    // Champion divisions
    "Champion 1": { "Champion 2": 1.15, "Champion 3": 2.40, "Champion 4": 3.80, "Champion 5": 5.35, "Grand Champion": 7.00 },
    "Champion 2": { "Champion 3": 1.25, "Champion 4": 2.65, "Champion 5": 4.20, "Grand Champion": 5.85 },
    "Champion 3": { "Champion 4": 1.40, "Champion 5": 2.95, "Grand Champion": 4.60 },
    "Champion 4": { "Champion 5": 1.55, "Grand Champion": 3.20 },
    "Champion 5": { "Grand Champion": 1.65 },
  }

  // Detailed division prices for 2s mode
  const divisionPrices2s: Record<string, Record<string, number>> = {
    // Platinum divisions
    "Platinum 1": { "Platinum 2": 0.30, "Platinum 3": 0.65, "Platinum 4": 1.05, "Platinum 5": 1.50, "Diamond 1": 2.00 },
    "Platinum 2": { "Platinum 3": 0.35, "Platinum 4": 0.75, "Platinum 5": 1.20, "Diamond 1": 1.70 },
    "Platinum 3": { "Platinum 4": 0.40, "Platinum 5": 0.85, "Diamond 1": 1.35 },
    "Platinum 4": { "Platinum 5": 0.45, "Diamond 1": 0.95 },
    "Platinum 5": { "Diamond 1": 0.50 },
    // Diamond divisions
    "Diamond 1": { "Diamond 2": 0.30, "Diamond 3": 0.65, "Diamond 4": 1.05, "Diamond 5": 1.50, "Champion 1": 2.00 },
    "Diamond 2": { "Diamond 3": 0.35, "Diamond 4": 0.75, "Diamond 5": 1.20, "Champion 1": 1.70 },
    "Diamond 3": { "Diamond 4": 0.40, "Diamond 5": 0.85, "Champion 1": 1.35 },
    "Diamond 4": { "Diamond 5": 0.45, "Champion 1": 0.95 },
    "Diamond 5": { "Champion 1": 0.50 },
    // Champion divisions
    "Champion 1": { "Champion 2": 1.00, "Champion 3": 2.10, "Champion 4": 3.30, "Champion 5": 4.60, "Grand Champion": 6.00 },
    "Champion 2": { "Champion 3": 1.10, "Champion 4": 2.30, "Champion 5": 3.60, "Grand Champion": 5.00 },
    "Champion 3": { "Champion 4": 1.20, "Champion 5": 2.50, "Grand Champion": 3.90 },
    "Champion 4": { "Champion 5": 1.30, "Grand Champion": 2.70 },
    "Champion 5": { "Grand Champion": 1.40 },
  }

  // Detailed division prices for Heatseeker mode
  const divisionPricesHeatseeker: Record<string, Record<string, number>> = {
    // Platinum divisions
    "Platinum 1": { "Platinum 2": 0.30, "Platinum 3": 0.65, "Platinum 4": 1.05, "Platinum 5": 1.50, "Diamond 1": 2.00 },
    "Platinum 2": { "Platinum 3": 0.35, "Platinum 4": 0.75, "Platinum 5": 1.20, "Diamond 1": 1.70 },
    "Platinum 3": { "Platinum 4": 0.40, "Platinum 5": 0.85, "Diamond 1": 1.35 },
    "Platinum 4": { "Platinum 5": 0.45, "Diamond 1": 0.95 },
    "Platinum 5": { "Diamond 1": 0.50 },
    // Diamond divisions
    "Diamond 1": { "Diamond 2": 0.30, "Diamond 3": 0.65, "Diamond 4": 1.05, "Diamond 5": 1.50, "Champion 1": 2.00 },
    "Diamond 2": { "Diamond 3": 0.35, "Diamond 4": 0.75, "Diamond 5": 1.20, "Champion 1": 1.70 },
    "Diamond 3": { "Diamond 4": 0.40, "Diamond 5": 0.85, "Champion 1": 1.35 },
    "Diamond 4": { "Diamond 5": 0.45, "Champion 1": 0.95 },
    "Diamond 5": { "Champion 1": 0.50 },
    // Champion divisions
    "Champion 1": { "Champion 2": 0.60, "Champion 3": 1.30, "Champion 4": 2.10, "Champion 5": 3.00, "Grand Champion": 4.00 },
    "Champion 2": { "Champion 3": 0.70, "Champion 4": 1.50, "Champion 5": 2.40, "Grand Champion": 3.40 },
    "Champion 3": { "Champion 4": 0.80, "Champion 5": 1.70, "Grand Champion": 2.70 },
    "Champion 4": { "Champion 5": 0.90, "Grand Champion": 2.00 },
    "Champion 5": { "Grand Champion": 1.00 },
  }

  // Helper to extract rank name and division
  const parseRank = (rank: string) => {
    if (rank === "Grand Champion") return { name: "Champion", division: 6 }
    const match = rank.match(/^(Bronze|Silver|Gold|Platinum|Diamond|Champion) (\d+)$/)
    if (match) {
      return { name: match[1], division: parseInt(match[2]) }
    }
    return { name: rank, division: 1 }
  }

  // Calculate price based on detailed division table
  const calculatePriceWithDivisions = (
    currentRank: string,
    desiredRank: string,
    divisionPrices: Record<string, Record<string, number>>
  ) => {
    const current = parseRank(currentRank)
    const desired = parseRank(desiredRank)

    // If same rank and division, price is 0
    if (current.name === desired.name && current.division === desired.division) return 0

    // If desired rank is lower than current, price is 0
    const rankOrder = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion"]
    const currentIndex = rankOrder.indexOf(current.name)
    const desiredIndex = rankOrder.indexOf(desired.name)

    if (desiredIndex < currentIndex) return 0
    if (desiredIndex === currentIndex && desired.division < current.division) return 0

    // Bronze, Silver, Gold to Platinum 1 or below is FREE
    if (currentIndex <= 2 && desiredIndex <= 2) return 0
    if (currentIndex <= 2 && desired.name === "Platinum" && desired.division === 1) return 0

    // Check if we have exact division pricing
    if (divisionPrices[currentRank]?.[desiredRank]) {
      return divisionPrices[currentRank][desiredRank]
    }

    // Calculate cumulative price if we don't have exact match
    let totalPrice = 0
    let currentPos = currentRank

    while (currentPos !== desiredRank) {
      const currentParsed = parseRank(currentPos)
      const nextPos = getNextRank(currentParsed)

      if (divisionPrices[currentPos]?.[nextPos]) {
        totalPrice += divisionPrices[currentPos][nextPos]
      }

      currentPos = nextPos
      if (currentPos === desiredRank) break
    }

    return Math.round(totalPrice * 100) / 100
  }

  // Helper to get next rank in sequence
  const getNextRank = (current: { name: string; division: number }) => {
    const rankOrder = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion"]
    const currentIndex = rankOrder.indexOf(current.name)

    if (current.division < 5) {
      return `${current.name} ${current.division + 1}`
    } else if (currentIndex < rankOrder.length - 1) {
      const nextRank = rankOrder[currentIndex + 1]
      return `${nextRank} 1`
    } else {
      return "Grand Champion"
    }
  }

  const extraServices = {
    "No extra service": 0,
    "Top 50 World": 30,
    "Top 10 World": 40,
    "Top 1 World": 75,
  }

  const calculatePrice = () => {
    if (activeTab === "rank") {
      if (!currentRank || !desiredRank || currentRank === desiredRank) return 0

      let divisionPrices: Record<string, Record<string, number>>
      if (gameMode === "1s") divisionPrices = divisionPrices1s
      else if (gameMode === "2s") divisionPrices = divisionPrices2s
      else divisionPrices = divisionPricesHeatseeker

      return calculatePriceWithDivisions(currentRank, desiredRank, divisionPrices)
    } else if (activeTab === "extras") {
      return extraServices[selectedExtra as keyof typeof extraServices] || 0
    }
    return 0
  }

  // Update fixed rank price when rank selection changes
  useEffect(() => {
    if (activeTab === "rank" && currentRank && desiredRank && currentRank !== desiredRank) {
      let divisionPrices: Record<string, Record<string, number>>
      if (gameMode === "1s") divisionPrices = divisionPrices1s
      else if (gameMode === "2s") divisionPrices = divisionPrices2s
      else divisionPrices = divisionPricesHeatseeker

      const price = calculatePriceWithDivisions(currentRank, desiredRank, divisionPrices)
      setFixedRankPrice(price)
    }
  }, [currentRank, desiredRank, gameMode, activeTab])

  // Generate package description for booster
  const generatePackageDescription = () => {
    const parts: string[] = []

    // Add rank boost if selected
    if (currentRank && desiredRank) {
      parts.push(`Rank Boost ${currentRank} To ${desiredRank}`)
    }

    // Add extra service if selected
    if (selectedExtra && selectedExtra !== "No extra service") {
      parts.push(selectedExtra)
    }

    // Add modifiers
    if (expressPriority) parts.push("Prioridade Express")

    return parts.join(" + ")
  }

  // Calculate total package price (rank + extras + modifiers)
  const calculatePackagePrice = () => {
    let total = 0

    // Use fixed rank price if set, otherwise calculate
    const rankPrice = fixedRankPrice > 0 ? fixedRankPrice : (currentRank && desiredRank ? calculatePrice() : 0)

    // Rank boost price - always add if rank is selected, regardless of active tab
    if (currentRank && desiredRank) {
      if (typeof rankPrice === "number") {
        total += rankPrice
      }
    }

    // Extra service price
    if (selectedExtra && selectedExtra !== "No extra service") {
      total += extraServices[selectedExtra as keyof typeof extraServices] || 0
    }

    // Apply modifiers only once to total
    if (expressPriority) total *= 1.2

    return Math.round(total * 100) / 100
  }

  const totalPrice = calculatePackagePrice()

  const handlePurchase = async () => {
    const packagePrice = calculatePackagePrice()
    const packageDescription = generatePackageDescription()

    if (packagePrice === 0 || !packageDescription) return

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item: {
            game: "rocket-league-sideswipe",
            gameName: "Rocket League Sideswipe",
            service: packageDescription,
            currentRank: currentRank || "",
            desiredRank: desiredRank || "",
            mode: gameMode,
            price: packagePrice,
            image: "/imgs/RL_Sideswipe_Coverart.png",
          },
          total: packagePrice,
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
    <div className="glass rounded-2xl p-6 pb-32 border border-purple-500/20 shadow-[0_10px_30px_-10px_rgba(168,85,247,0.15)]">
      {/* Game Mode Selector */}
      <div className="flex gap-2 mb-6">
        {["1s", "2s", "Heatseeker"].map((mode) => (
          <button
            key={mode}
            onClick={() => setGameMode(mode)}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              gameMode === mode
                ? "bg-purple-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {mode.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab("rank")}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeTab === "rank"
              ? "bg-purple-600 text-white"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700"
          }`}
        >
          Subir de Rank
        </button>
        <button
          onClick={() => setActiveTab("extras")}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${
            activeTab === "extras"
              ? "bg-purple-600 text-white"
              : "bg-gray-800 text-gray-400 hover:bg-gray-700"
          }`}
        >
          Serviços Extras
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "rank" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Current Rank */}
            <div className="glass rounded-2xl p-4 border border-purple-500/20">
              <h3 className="text-white font-semibold mb-4">Rank Atual</h3>
              <div className="grid grid-cols-4 gap-2 max-h-[400px] overflow-y-auto pr-2">
                {currentRanks.map((rank) => (
                  <button
                    key={rank}
                    onClick={() => setCurrentRank(rank)}
                    className={`rank-card p-2 ${currentRank === rank ? 'selected' : ''}`}
                    style={currentRank === rank ? { borderColor: getRankColor(rank), boxShadow: `0 0 20px ${getRankColor(rank)}40` } : {}}
                  >
                    <div className="relative w-full aspect-square mb-1">
                      <Image
                        src={rankImages[rank]}
                        alt={rank}
                        fill
                        className="object-contain"
                        unoptimized
                      />
                    </div>
                    <p className="text-xs text-white text-center">{rank}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Desired Rank */}
            <div className="glass rounded-2xl p-4 border border-purple-500/20">
              <h3 className="text-white font-semibold mb-4">Rank Desejado</h3>
              <div className="grid grid-cols-4 gap-2 max-h-[400px] overflow-y-auto pr-2">
                {desiredRanks.map((rank) => (
                  <button
                    key={rank}
                    onClick={() => setDesiredRank(rank)}
                    className={`rank-card p-2 ${desiredRank === rank ? 'selected' : ''}`}
                    style={desiredRank === rank ? { borderColor: getRankColor(rank), boxShadow: `0 0 20px ${getRankColor(rank)}40` } : {}}
                  >
                    <div className="relative w-full aspect-square mb-1">
                      <Image
                        src={rankImages[rank]}
                        alt={rank}
                        fill
                        className="object-contain"
                        unoptimized
                      />
                    </div>
                    <p className="text-xs text-white text-center">{rank}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Modifiers - Only in Rank Up tab, NO Duo Queue for 1v1 */}
          <div className="mt-6 pt-6 border-t border-purple-500/20">
            <h3 className="text-white font-semibold mb-4">Modificadores</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between glass-light rounded-xl p-4 border border-purple-500/10">
                <div>
                  <p className="text-white font-semibold">🎥 Transmissão via Discord</p>
                  <p className="text-gray-400 text-sm">Grátis</p>
                </div>
                <button
                  onClick={() => setDiscordStream(!discordStream)}
                  className={`w-14 h-8 rounded-full p-1 transition-all duration-300 ${discordStream ? 'bg-purple-600 shadow-[0_0_15px_rgba(168,85,247,0.5)]' : 'bg-gray-700'}`}
                >
                  <div className={`w-6 h-6 rounded-full bg-white transition-transform duration-300 ${discordStream ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between glass-light rounded-xl p-4 border border-purple-500/10">
                <div>
                  <p className="text-white font-semibold">⚡ Prioridade Express</p>
                  <p className="text-gray-400 text-sm">Início imediato (+20%)</p>
                </div>
                <button
                  onClick={() => setExpressPriority(!expressPriority)}
                  className={`w-14 h-8 rounded-full p-1 transition-all duration-300 ${expressPriority ? 'bg-purple-600 shadow-[0_0_15px_rgba(168,85,247,0.5)]' : 'bg-gray-700'}`}
                >
                  <div className={`w-6 h-6 rounded-full bg-white transition-transform duration-300 ${expressPriority ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === "extras" && (
        <div className="space-y-4">
          <h3 className="text-white font-semibold mb-4">Serviços Extras (Any Mode)</h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(extraServices).map(([service, price]) => (
              <button
                key={service}
                onClick={() => setSelectedExtra(service)}
                className={`rank-card p-4 ${selectedExtra === service ? 'selected' : ''}`}
              >
                <p className="text-white font-semibold">{service}</p>
                <p className="text-purple-300">${price}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-purple-500/20 shadow-[0_-10px_30px_-10px_rgba(168,85,247,0.3)]">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {currentRank && (
                <div className="relative w-10 h-10">
                  <Image src={rankImages[currentRank]} alt={currentRank} fill className="object-contain" unoptimized />
                </div>
              )}
              <span className="text-gray-400">→</span>
              {desiredRank && (
                <div className="relative w-10 h-10">
                  <Image src={rankImages[desiredRank]} alt={desiredRank} fill className="object-contain" unoptimized />
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                ${totalPrice}
              </span>
              <button
                onClick={handlePurchase}
                disabled={!totalPrice || totalPrice === 0}
                className="btn-primary px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Purchase
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
