"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

interface RLCalculatorProps {
  onPurchase?: (details: any) => void
}

export default function RLCalculator({ onPurchase }: RLCalculatorProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"rank" | "rewards" | "tournaments">("rank")
  const [gameMode, setGameMode] = useState<"2v2" | "3v3" | "1v1">("2v2")
  
  const handleGameModeChange = (mode: "2v2" | "3v3" | "1v1") => {
    setGameMode(mode)
  }
  
  // Rank Boost State
  const [currentRank, setCurrentRank] = useState("")
  const [desiredRank, setDesiredRank] = useState("")
  const [fixedRankPrice, setFixedRankPrice] = useState(0) // Fixed price from rank boost
  
  // Division/MMR State
  const [divisionMMRRank, setDivisionMMRRank] = useState("")
  const [divisionAmount, setDivisionAmount] = useState(1)
  const [mmrAmount, setMmrAmount] = useState(100)
  const [isDivisionMode, setIsDivisionMode] = useState(true)
  
  // Modifiers
  const [duoQueue, setDuoQueue] = useState(false)
  const [discordStream, setDiscordStream] = useState(false)
  const [expressPriority, setExpressPriority] = useState(false)
  
  // Extra Services
  const [seasonRewardWins, setSeasonRewardWins] = useState("")
  const [placementMatches, setPlacementMatches] = useState("")
  const [tournamentRank, setTournamentRank] = useState("") // For tournaments: rank selection
  const [tournamentColor, setTournamentColor] = useState("") // For tournaments: color selection (1 win or 3 wins)
  const [selectedTournament, setSelectedTournament] = useState("")
  const [selectedSeasonReward, setSelectedSeasonReward] = useState("")
  
  // Rank Atual - sem SSL
  const currentRanks = [
    "Bronze 1", "Bronze 2", "Bronze 3",
    "Silver 1", "Silver 2", "Silver 3",
    "Gold 1", "Gold 2", "Gold 3",
    "Platinum 1", "Platinum 2", "Platinum 3",
    "Diamond 1", "Diamond 2", "Diamond 3",
    "Champion 1", "Champion 2", "Champion 3",
    "Grand Champion 1", "Grand Champion 2", "Grand Champion 3",
  ]

  // Rank Desejado - com SSL
  const desiredRanks = [
    "Bronze 1", "Bronze 2", "Bronze 3",
    "Silver 1", "Silver 2", "Silver 3",
    "Gold 1", "Gold 2", "Gold 3",
    "Platinum 1", "Platinum 2", "Platinum 3",
    "Diamond 1", "Diamond 2", "Diamond 3",
    "Champion 1", "Champion 2", "Champion 3",
    "Grand Champion 1", "Grand Champion 2", "Grand Champion 3",
    "SSL"
  ]
  
  const rankImages: Record<string, string> = {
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
    "Grand Champion 1": "/imgs/ranks/rl/GC 1 RL.png",
    "Grand Champion 2": "/imgs/ranks/rl/GC 2 RL.png",
    "Grand Champion 3": "/imgs/ranks/rl/GC 3 RL.png",
    "SSL": "/imgs/ranks/rl/SSL RL.png",
  }
  
  const getRankColor = (rank: string) => {
    if (rank.includes("Bronze")) return "#cd7f32"
    if (rank.includes("Silver")) return "#c0c0c0"
    if (rank.includes("Gold")) return "#ffd700"
    if (rank.includes("Platinum")) return "#e5e4e2"
    if (rank.includes("Diamond")) return "#b9f2ff"
    if (rank.includes("Champion")) return "#ff9800"
    if (rank.includes("Grand Champion")) return "#4caf50"
    if (rank.includes("SSL")) return "#f44336"
    return "#ffffff"
  }

  const isRankEqualOrLower = (rank: string, targetRank: string) => {
    const rankOrder = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion", "Grand Champion", "SSL"]
    
    // Map reward names to rank names
    const rewardToRankMap: Record<string, string> = {
      "Bronze-Platinum": "Platinum",
      "Diamond": "Diamond",
      "Champion": "Champion",
      "GC Red": "Grand Champion",
      "SSL White": "SSL"
    }
    
    const mappedRank = rewardToRankMap[rank] || rank
    const targetBase = targetRank.split(" ")[0]
    
    const rankIndex = rankOrder.indexOf(mappedRank)
    const targetIndex = rankOrder.indexOf(targetBase)
    
    return rankIndex <= targetIndex
  }

  // Generate progression list for boost
  const getProgressionList = (from: string, to: string) => {
    if (!from || !to) return []
    
    const allRanks = [
      "Bronze 1", "Bronze 2", "Bronze 3",
      "Silver 1", "Silver 2", "Silver 3",
      "Gold 1", "Gold 2", "Gold 3",
      "Platinum 1", "Platinum 2", "Platinum 3",
      "Diamond 1", "Diamond 2", "Diamond 3",
      "Champion 1", "Champion 2", "Champion 3",
      "Grand Champion 1", "Grand Champion 2", "Grand Champion 3",
      "SSL"
    ]
    
    const fromIndex = allRanks.indexOf(from)
    const toIndex = allRanks.indexOf(to)
    
    if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) return []
    
    return allRanks.slice(fromIndex, toIndex + 1)
  }

  
  // Rank Boost Prices for 2v2/3v3
  const rankBoostPrices2v2 = {
    "Bronze 1": { "Bronze 2": 1, "Bronze 3": 2, "Silver 1": 4 },
    "Bronze 2": { "Bronze 3": 1, "Silver 1": 3 },
    "Bronze 3": { "Silver 1": 2, "Silver 2": 3.5, "Silver 3": 5 },
    "Silver 1": { "Silver 2": 1.5, "Silver 3": 3, "Gold 1": 6 },
    "Silver 2": { "Silver 3": 1.5, "Gold 1": 4.5 },
    "Silver 3": { "Gold 1": 3, "Gold 2": 4.5, "Gold 3": 7 },
    "Gold 1": { "Gold 2": 2, "Gold 3": 4, "Platinum 1": 8 },
    "Gold 2": { "Gold 3": 2, "Platinum 1": 6 },
    "Gold 3": { "Platinum 1": 4, "Platinum 2": 7, "Platinum 3": 11 },
    "Platinum 1": { "Platinum 2": 3, "Platinum 3": 6.5, "Diamond 1": 10.5 },
    "Platinum 2": { "Platinum 3": 3.5, "Diamond 1": 7 },
    "Platinum 3": { "Diamond 1": 4, "Diamond 2": 8.5, "Diamond 3": 13.5 },
    "Diamond 1": { "Diamond 2": 4.5, "Diamond 3": 9.5, "Champion 1": 16.5 },
    "Diamond 2": { "Diamond 3": 5, "Champion 1": 12 },
    "Diamond 3": { "Champion 1": 7, "Champion 2": 15, "Champion 3": 26 },
    "Champion 1": { "Champion 2": 8, "Champion 3": 19, "Grand Champion 1": 35 },
    "Champion 2": { "Champion 3": 11, "Grand Champion 1": 24 },
    "Champion 3": { "Grand Champion 1": 16, "Grand Champion 2": 41, "SSL": 116 },
    "Grand Champion 1": { "Grand Champion 2": 25, "Grand Champion 3": 65, "SSL": 100 },
    "Grand Champion 2": { "Grand Champion 3": 40, "SSL": 75 },
    "Grand Champion 3": { "SSL": 35 },
  }
  
  // Package Deals
  const packageDeals = {
    "Bronze 1-Platinum 1": 12,
    "Platinum 1-Champion 1": 24,
    "Diamond 1-Grand Champion 1": 45,
    "Champion 1-Grand Champion 1": 32,
    "Grand Champion 1-SSL": 130,
    "Champion 1-SSL": 155,
    "Bronze 1-SSL": 210,
  }
  
  // 1v1 Prices - Complete pricing
  const rankBoostPrices1v1 = {
    "Bronze 1": { "Bronze 2": 1, "Bronze 3": 2, "Silver 1": 4 },
    "Bronze 2": { "Bronze 3": 1, "Silver 1": 3 },
    "Bronze 3": { "Silver 1": 2, "Silver 2": 3.5, "Silver 3": 5 },
    "Silver 1": { "Silver 2": 1.5, "Silver 3": 3, "Gold 1": 6 },
    "Silver 2": { "Silver 3": 1.5, "Gold 1": 4.5 },
    "Silver 3": { "Gold 1": 3, "Gold 2": 4.5, "Gold 3": 7 },
    "Gold 1": { "Gold 2": 2, "Gold 3": 4, "Platinum 1": 8 },
    "Gold 2": { "Gold 3": 2, "Platinum 1": 6 },
    "Gold 3": { "Platinum 1": 4, "Platinum 2": 7, "Platinum 3": 11 },
    "Platinum 1": { "Platinum 2": 3, "Platinum 3": 6.5, "Diamond 1": 10.5 },
    "Platinum 2": { "Platinum 3": 3.5, "Diamond 1": 7 },
    "Platinum 3": { "Diamond 1": 4, "Diamond 2": 8.5, "Diamond 3": 13.5 },
    "Diamond 1": { "Diamond 2": 4.5, "Diamond 3": 9.5, "Champion 1": 16.5 },
    "Diamond 2": { "Diamond 3": 5, "Champion 1": 12 },
    "Diamond 3": { "Champion 1": 7, "Champion 2": 15, "Champion 3": 26 },
    "Champion 1": { "Champion 2": 8, "Champion 3": 19, "Grand Champion 1": 35 },
    "Champion 2": { "Champion 3": 11, "Grand Champion 1": 24 },
    "Champion 3": { "Grand Champion 1": 16, "Grand Champion 2": 41, "SSL": 116 },
    "Grand Champion 1": { "Grand Champion 2": 25, "Grand Champion 3": 65, "SSL": 100 },
    "Grand Champion 2": { "Grand Champion 3": 40, "SSL": 75 },
    "Grand Champion 3": { "SSL": 35 },
  }
  
  // Division/MMR Prices
  const divisionMMRPrices = {
    "Bronze": { division: 0.75, mmr: 2.5 },
    "Silver": { division: 0.75, mmr: 2.5 },
    "Gold": { division: 1.25, mmr: 4 },
    "Platinum": { division: 1.25, mmr: 4 },
    "Diamond": { division: 1.75, mmr: 6 },
    "Champion 1-2": { division: 2.75, mmr: 9 },
    "Champion 3": { division: 4.5, mmr: 15 },
    "Grand Champion 1": { division: 7, mmr: 23 },
    "Grand Champion 2": { division: 11, mmr: 35 },
    "Grand Champion 3": { division: 20, mmr: 65 },
  }
  
  // Season Rewards
  const seasonRewardPrices = {
    "Bronze-Platinum": 3,
    "Diamond": 5,
    "Champion": 8,
    "GC Red": 15,
    "SSL White": 35,
  }
  
  // MD10 Prices
  const md10Prices = {
    "Unranked": 10,
    "Diamond": 8,
    "Champion": 12,
    "Grand Champion": 20,
  }
  
  // Update fixed rank price when rank selection changes
  useEffect(() => {
    if (activeTab === "rank" && currentRank && desiredRank) {
      const prices = gameMode === "1v1" ? rankBoostPrices1v1 : rankBoostPrices2v2
      let basePrice = 0

      if (gameMode === "1v1") {
        const currentPrices = prices[currentRank as keyof typeof prices]
        if (currentPrices) {
          const price = currentPrices[desiredRank as keyof typeof currentPrices]
          if (typeof price === "number") {
            basePrice = price
          }
        }
      } else {
        const rankOrder = [
          "Bronze 1", "Bronze 2", "Bronze 3",
          "Silver 1", "Silver 2", "Silver 3",
          "Gold 1", "Gold 2", "Gold 3",
          "Platinum 1", "Platinum 2", "Platinum 3",
          "Diamond 1", "Diamond 2", "Diamond 3",
          "Champion 1", "Champion 2", "Champion 3",
          "Grand Champion 1", "Grand Champion 2", "Grand Champion 3",
          "SSL"
        ]

        const currentIndex = rankOrder.indexOf(currentRank)
        const desiredIndex = rankOrder.indexOf(desiredRank)

        if (currentIndex !== -1 && desiredIndex !== -1 && currentIndex < desiredIndex) {
          for (let i = currentIndex; i < desiredIndex; i++) {
            const fromRank = rankOrder[i]
            const toRank = rankOrder[i + 1]
            const stepPrices = prices[fromRank as keyof typeof prices]
            if (stepPrices) {
              const stepPrice = stepPrices[toRank as keyof typeof stepPrices]
              if (typeof stepPrice === "number") {
                basePrice += stepPrice
              }
            }
          }
        }
      }

      setFixedRankPrice(basePrice)
    }
  }, [currentRank, desiredRank, gameMode, activeTab])

  
  const calculatePrice = () => {
    let basePrice = 0
    let appliedPackage = ""

    if (activeTab === "rank") {
      if (!currentRank || !desiredRank) return 0

      const prices = gameMode === "1v1" ? rankBoostPrices1v1 : rankBoostPrices2v2

      // Check for package deals
      const packageKey = `${currentRank}-${desiredRank}`
      if (packageDeals[packageKey as keyof typeof packageDeals]) {
        basePrice = packageDeals[packageKey as keyof typeof packageDeals]
        appliedPackage = packageKey
      } else {
        // Calculate step by step - sum all intermediate ranks
        if (gameMode === "1v1") {
          // For 1v1, use direct lookup
          const currentPrices = prices[currentRank as keyof typeof prices]
          if (currentPrices) {
            const price = currentPrices[desiredRank as keyof typeof currentPrices]
            if (typeof price === "number") {
              basePrice = price
            } else if (price === "Consultar") {
              return "Consultar"
            }
          }
        } else {
          // For 2v2/3v3, calculate by summing all intermediate steps
          const rankOrder = [
            "Bronze 1", "Bronze 2", "Bronze 3",
            "Silver 1", "Silver 2", "Silver 3",
            "Gold 1", "Gold 2", "Gold 3",
            "Platinum 1", "Platinum 2", "Platinum 3",
            "Diamond 1", "Diamond 2", "Diamond 3",
            "Champion 1", "Champion 2", "Champion 3",
            "Grand Champion 1", "Grand Champion 2", "Grand Champion 3",
            "SSL"
          ]

          const currentIndex = rankOrder.indexOf(currentRank)
          const desiredIndex = rankOrder.indexOf(desiredRank)

          if (currentIndex === -1 || desiredIndex === -1 || currentIndex >= desiredIndex) {
            return 0
          }

          // Sum all steps from current to desired
          for (let i = currentIndex; i < desiredIndex; i++) {
            const fromRank = rankOrder[i]
            const toRank = rankOrder[i + 1]
            const stepPrices = prices[fromRank as keyof typeof prices]
            if (stepPrices) {
              const stepPrice = stepPrices[toRank as keyof typeof stepPrices]
              if (typeof stepPrice === "number") {
                basePrice += stepPrice
              }
            }
          }
        }
      }
    } else if (activeTab === "rewards") {
      if (selectedSeasonReward) {
        basePrice = seasonRewardPrices[selectedSeasonReward as keyof typeof seasonRewardPrices] || 0
      }
    } else if (activeTab === "tournaments") {
      if (selectedTournament) {
        if (selectedTournament.includes("1 Win")) {
          basePrice = 5
        } else if (selectedTournament.includes("Bronze to Champion")) {
          basePrice = 8
        } else if (selectedTournament.includes("Grand Champion")) {
          basePrice = 45
        } else if (selectedTournament.includes("SSL")) {
          basePrice = 75
        }
      }
    }

    // Apply modifiers
    let finalPrice = basePrice
    if (duoQueue) finalPrice *= 1.3
    if (expressPriority) finalPrice *= 1.2

    return Math.round(finalPrice * 100) / 100
  }

  // Generate package description for booster
  const generatePackageDescription = () => {
    const parts: string[] = []

    // Add rank boost if selected
    if (currentRank && desiredRank) {
      parts.push(`Rank Boost ${currentRank} To ${desiredRank}`)
    }

    // Add season reward if selected
    if (selectedSeasonReward) {
      const rankName = selectedSeasonReward.replace("-", " ")
      parts.push(`Tag de ${rankName} Season reward`)
    }

    // Add tournament if selected (rank for 1 Win + color for 3 Wins)
    if (tournamentRank || tournamentColor) {
      const tournamentParts: string[] = []
      if (tournamentRank) {
        tournamentParts.push(`Tag de ${tournamentRank} (1 Win)`)
      }
      if (tournamentColor) {
        const colorName = tournamentColor.includes("Green") ? "Verde" :
                          tournamentColor.includes("Red") ? "Vermelho Brilhante" :
                          tournamentColor.includes("Pink") ? "Branco/Rosa Neon" : ""
        tournamentParts.push(`Tag de ${colorName} (3 Wins)`)
      }
      if (tournamentParts.length > 0) {
        parts.push(tournamentParts.join(" + ") + " Torneio")
      }
    }

    // Add modifiers
    if (duoQueue) parts.push("Duo Queue")
    if (expressPriority) parts.push("Prioridade Express")

    return parts.join(" + ")
  }

  // Calculate total package price (rank + rewards + tournaments + modifiers)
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

    // Season reward price
    if (selectedSeasonReward) {
      total += seasonRewardPrices[selectedSeasonReward as keyof typeof seasonRewardPrices] || 0
    }

    // Tournament price (rank for 1 Win + color for 3 Wins)
    if (tournamentRank) {
      total += getTournamentPrice(tournamentRank)
    }
    if (tournamentColor) {
      if (tournamentColor.includes("Green")) {
        total += 8
      } else if (tournamentColor.includes("Red")) {
        total += 45
      } else if (tournamentColor.includes("Pink")) {
        total += 75
      }
    }

    // Apply modifiers only once to total
    if (duoQueue) total *= 1.3
    if (expressPriority) total *= 1.2

    return Math.round(total * 100) / 100
  }

  // Calculate additional price (rewards + tournaments only)
  const calculateAdditionalPrice = () => {
    let additional = 0

    // Season reward price
    if (selectedSeasonReward) {
      additional += seasonRewardPrices[selectedSeasonReward as keyof typeof seasonRewardPrices] || 0
    }

    // Tournament price
    if (selectedTournament) {
      if (selectedTournament.includes("1 Win")) {
        additional += 5
      } else if (selectedTournament.includes("Bronze to Champion")) {
        additional += 8
      } else if (selectedTournament.includes("Grand Champion")) {
        additional += 45
      } else if (selectedTournament.includes("SSL")) {
        additional += 75
      }
    }

    return additional
  }
  
  // Calculate tournament price based on rank (+$3 per rank tier)
  const tournamentPrices: Record<string, number> = {
    "Bronze": 5,
    "Silver": 8,
    "Gold": 11,
    "Platinum": 14,
    "Diamond": 17,
    "Champion": 20,
    "GC": 23,
    "SSL": 26,
  }

  const getTournamentPrice = (rank: string) => {
    return tournamentPrices[rank] || 5
  }

  const totalPrice = calculatePackagePrice()
  const tournamentPrice = tournamentRank ? getTournamentPrice(tournamentRank) : 0
  const rankPrice = calculatePrice()
  const additionalPrice = calculateAdditionalPrice()
  
  const tabs = [
    { id: "rank", label: "Subir de Rank" },
    { id: "rewards", label: "Recompensas de Temporada" },
    { id: "tournaments", label: "Torneios" },
  ]

  // Check if tournament is locked based on desired rank
  const isTournamentLocked = (color: string) => {
    if (!desiredRank) return true

    const rankOrder = [
      "Bronze 1", "Bronze 2", "Bronze 3",
      "Silver 1", "Silver 2", "Silver 3",
      "Gold 1", "Gold 2", "Gold 3",
      "Platinum 1", "Platinum 2", "Platinum 3",
      "Diamond 1", "Diamond 2", "Diamond 3",
      "Champion 1", "Champion 2", "Champion 3",
      "Grand Champion 1", "Grand Champion 2", "Grand Champion 3",
      "SSL"
    ]

    const desiredIndex = rankOrder.indexOf(desiredRank)
    const championIndex = rankOrder.indexOf("Champion 3")
    const gcIndex = rankOrder.indexOf("Grand Champion 1")
    const sslIndex = rankOrder.indexOf("SSL")

    if (color === "green") {
      // Green is unlocked for Bronze to Champion
      return desiredIndex > championIndex
    } else if (color === "red") {
      // Red is unlocked for GC and above (including all GC divisions and SSL)
      return desiredIndex < gcIndex
    } else if (color === "pink") {
      // Pink is unlocked only for SSL
      return desiredIndex < sslIndex
    }

    return false
  }
  
  return (
    <div className="glass rounded-2xl p-6 pb-32 border border-purple-500/20 shadow-[0_10px_30px_-10px_rgba(168,85,247,0.15)]">
      {/* Game Mode Selector */}
      <div className="flex gap-2 mb-6">
        {["2v2", "3v3", "1v1"].map((mode) => (
          <button
            key={mode}
            onClick={() => handleGameModeChange(mode as "2v2" | "3v3" | "1v1")}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              gameMode === mode
                ? "bg-purple-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>
      
      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-purple-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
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
              {gameMode !== "1v1" && (
                <div className="flex items-center justify-between glass-light rounded-xl p-4 border border-purple-500/10">
                  <div>
                    <p className="text-white font-semibold">🎮 Duo Queue</p>
                    <p className="text-gray-400 text-sm">Jogar com booster (+30%)</p>
                  </div>
                  <button
                    onClick={() => setDuoQueue(!duoQueue)}
                    className={`w-14 h-8 rounded-full p-1 transition-all duration-300 ${duoQueue ? 'bg-purple-600 shadow-[0_0_15px_rgba(168,85,247,0.5)]' : 'bg-gray-700'}`}
                  >
                    <div className={`w-6 h-6 rounded-full bg-white transition-transform duration-300 ${duoQueue ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>
              )}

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

      {activeTab === "rewards" && (
        <div className="space-y-4">
          <h3 className="text-white font-semibold mb-4">Season Reward Wins (10 Vitórias)</h3>
          <p className="text-gray-400 text-sm mb-4">
            {desiredRank ? `Recompensas disponíveis até: ${desiredRank}` : "Selecione um rank desejado na aba 'Subir de Rank' para ver as recompensas disponíveis"}
          </p>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(seasonRewardPrices).map(([rank, price]) => {
              // Lock rewards higher than desired rank
              const isLocked = desiredRank && !isRankEqualOrLower(rank, desiredRank)
              return (
                <button
                  key={rank}
                  onClick={() => !isLocked && setSelectedSeasonReward(selectedSeasonReward === rank ? "" : rank)}
                  disabled={isLocked || false}
                  className={`rank-card p-4 ${selectedSeasonReward === rank ? 'selected' : ''} ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <p className="text-white font-semibold">{rank}</p>
                  <p className="text-purple-300">${price}</p>
                  {isLocked && <p className="text-xs text-gray-500 mt-1">🔒 Bloqueado</p>}
                </button>
              )
            })}
          </div>
        </div>
      )}
      
      {activeTab === "tournaments" && (
        <div className="space-y-4">
          <h3 className="text-white font-semibold mb-4">Torneios Oficiais Psyonix</h3>
          <p className="text-gray-400 text-sm mb-4">
            Tags de torneio adicionam valor à conta. Ranks baixos/médios têm pouco valor. GC e SSL são premium ($50-$300+).
          </p>
          
          {/* 1 Win - Standard Gray Title */}
          <div className="glass rounded-xl p-4 border border-purple-500/20">
            <h4 className="text-white font-semibold mb-3">1 Vitória na Temporada (Título Cinza Padrão)</h4>
            <p className="text-gray-400 text-sm mb-3">Disponível para todos os ranks (Bronze a SSL)</p>
            <div className="grid grid-cols-2 gap-3">
              {["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion", "GC", "SSL"].map((rank) => (
                <button 
                  key={rank} 
                  onClick={() => setTournamentRank(tournamentRank === rank ? "" : rank)}
                  className={`rank-card p-3 text-sm ${tournamentRank === rank ? 'selected' : ''}`}
                >
                  <p className="text-white font-medium">{rank}</p>
                  <p className="text-purple-300">${getTournamentPrice(rank)}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 3 Wins - Bright Colored Title */}
          <div className="glass rounded-xl p-4 border border-purple-500/20">
            <h4 className="text-white font-semibold mb-3">3 Vitórias no Mesmo Rank (Título Colorido Brilhante)</h4>
            <p className="text-gray-400 text-sm mb-3">Tags de alto valor para colecionadores</p>
            
            <div className="space-y-3">
              {/* Bronze to Champion - Green */}
              <div className="glass-light rounded-lg p-3 border border-green-500/30">
                <p className="text-green-400 font-semibold mb-2">Bronze a Campeão - Verde</p>
                <p className="text-gray-400 text-sm mb-2">Baixo valor financeiro</p>
                <button 
                  onClick={() => setTournamentColor(tournamentColor === "3 Wins - Green" ? "" : "3 Wins - Green")}
                  className={`rank-card p-2 w-full text-sm ${tournamentColor === "3 Wins - Green" ? 'selected' : ''} ${isTournamentLocked("green") ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={isTournamentLocked("green")}
                >
                  <p className="text-white">$8</p>
                  {isTournamentLocked("green") && <p className="text-xs text-gray-500 mt-1">🔒 Bloqueado</p>}
                </button>
              </div>

              {/* Grand Champion - Glowing Red */}
              <div className="glass-light rounded-lg p-3 border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
                <p className="text-red-400 font-semibold mb-2">Grand Champion - Vermelho Brilhante</p>
                <p className="text-gray-400 text-sm mb-2">Premium - $50-$150+ dependendo da temporada</p>
                <button 
                  onClick={() => setTournamentColor(tournamentColor === "3 Wins - Red" ? "" : "3 Wins - Red")}
                  className={`rank-card p-2 w-full text-sm ${tournamentColor === "3 Wins - Red" ? 'selected' : ''} ${isTournamentLocked("red") ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={isTournamentLocked("red")}
                >
                  <p className="text-white">$45</p>
                  {isTournamentLocked("red") && <p className="text-xs text-gray-500 mt-1">🔒 Bloqueado</p>}
                </button>
              </div>

              {/* SSL - Bright White / Neon Pink */}
              <div className="glass-light rounded-lg p-3 border border-pink-500/30 shadow-[0_0_15px_rgba(236,72,153,0.3)]">
                <p className="text-pink-400 font-semibold mb-2">Supersonic Legend - Branco Brilhante / Rosa Neon</p>
                <p className="text-gray-400 text-sm mb-2">Ultra Premium - $100-$300+ para colecionadores</p>
                <button 
                  onClick={() => setTournamentColor(tournamentColor === "3 Wins - Pink" ? "" : "3 Wins - Pink")}
                  className={`rank-card p-2 w-full text-sm ${tournamentColor === "3 Wins - Pink" ? 'selected' : ''} ${isTournamentLocked("pink") ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={isTournamentLocked("pink")}
                >
                  <p className="text-white">$75</p>
                  {isTournamentLocked("pink") && <p className="text-xs text-gray-500 mt-1">🔒 Bloqueado</p>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Fixed Order Summary */}
      <div className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-purple-500/20 shadow-[0_-10px_30px_-10px_rgba(168,85,247,0.2)]">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Current Rank Icon */}
            {currentRank && (
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12">
                  <Image
                    src={rankImages[currentRank]}
                    alt={currentRank}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5M6 18l-5-5m0 0l5 5" />
                </svg>
              </div>
            )}
            
            {/* Desired Rank Icon */}
            {desiredRank && (
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12">
                  <Image
                    src={rankImages[desiredRank]}
                    alt={desiredRank}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
              </div>
            )}
            
            {/* Total Price */}
            <div className="flex-1 text-right">
              <div className="space-y-1">
                {typeof rankPrice === "number" && rankPrice > 0 && (
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-gray-400 text-xs">Subir de Rank:</span>
                    <span className="text-lg font-bold text-white">${rankPrice}</span>
                  </div>
                )}
                {selectedSeasonReward && (
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-gray-400 text-xs">Recompensa:</span>
                    <span className="text-lg font-bold text-purple-400">+${seasonRewardPrices[selectedSeasonReward as keyof typeof seasonRewardPrices] || 0}</span>
                  </div>
                )}
                {tournamentRank && (
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-gray-400 text-xs">Torneio (1 Win):</span>
                    <span className="text-lg font-bold text-purple-400">+${tournamentPrice}</span>
                  </div>
                )}
                {tournamentColor && (
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-gray-400 text-xs">Torneio (3 Wins):</span>
                    <span className="text-lg font-bold text-purple-400">
                      +${tournamentColor.includes("Green") ? 8 : tournamentColor.includes("Red") ? 45 : tournamentColor.includes("Pink") ? 75 : 0}
                    </span>
                  </div>
                )}
                {duoQueue && (
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-gray-400 text-xs">Duo Queue:</span>
                    <span className="text-lg font-bold text-yellow-400">+30%</span>
                  </div>
                )}
                {expressPriority && (
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-gray-400 text-xs">Express:</span>
                    <span className="text-lg font-bold text-yellow-400">+20%</span>
                  </div>
                )}
                <div className="flex items-center justify-end gap-2 border-t border-gray-700 pt-1">
                  <span className="text-gray-400 text-sm mr-2">Total:</span>
                  <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                    {typeof totalPrice === "string" ? totalPrice : `$${totalPrice}`}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Purchase Button */}
            <button
              onClick={async () => {
                const packagePrice = calculatePackagePrice()
                const packageDescription = generatePackageDescription()

                if (packagePrice > 0 && packageDescription) {
                  try {
                    const response = await fetch("/api/checkout", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        item: {
                          game: "rocket-league",
                          gameName: "Rocket League",
                          service: packageDescription,
                          currentRank: currentRank || "",
                          desiredRank: desiredRank || "",
                          mode: gameMode,
                          price: packagePrice,
                          image: "/imgs/jogos/rocket_league_steam_d94b86b9da.png",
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
              }}
              disabled={calculatePackagePrice() === 0 || !generatePackageDescription()}
              className="btn-primary px-8 py-3 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Purchase
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
