"use client"

import { useState } from "react"
import Image from "next/image"
import { useCart } from "@/contexts/CartContext"

interface RLSSCalculatorProps {
  onPurchase?: (data: any) => void
}

export default function RLSSCalculator({ onPurchase }: RLSSCalculatorProps) {
  const { addToCart } = useCart()
  const [currentRank, setCurrentRank] = useState("")
  const [desiredRank, setDesiredRank] = useState("")
  const [gameMode, setGameMode] = useState("2s")
  const [duoQueue, setDuoQueue] = useState(false)
  const [discordStream, setDiscordStream] = useState(false)
  const [expressPriority, setExpressPriority] = useState(false)

  // RLSS Ranks: Bronze V, Silver V, Gold V, Platinum V, Diamond V, Champion V, Grand Champion
  const ranks = [
    "Bronze V", "Silver V", "Gold V", "Platinum V", "Diamond V", "Champion V", "Grand Champion"
  ]

  const rankImages: Record<string, string> = {
    "Bronze V": "/imgs/ranks/rlss/Bronze V RLSS.png",
    "Silver V": "/imgs/ranks/rlss/Silver V RLSS.png",
    "Gold V": "/imgs/ranks/rlss/Gold V RLSS.png",
    "Platinum V": "/imgs/ranks/rlss/Platinum V RLSS.png",
    "Diamond V": "/imgs/ranks/rlss/Diamond V RLSS.png",
    "Champion V": "/imgs/ranks/rlss/Champion V RLSS.png",
    "Grand Champion": "/imgs/ranks/rlss/GC RLSS.png",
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

  const rlssPrices: Record<string, Record<string, Record<string, number>>> = {
    "1s": {
      "Bronze V": { "Silver V": 0, "Gold V": 0, "Platinum V": 6, "Diamond V": 8, "Champion V": 13, "Grand Champion": 20 },
      "Silver V": { "Gold V": 0, "Platinum V": 4, "Diamond V": 6, "Champion V": 11, "Grand Champion": 18 },
      "Gold V": { "Platinum V": 2, "Diamond V": 4, "Champion V": 9, "Grand Champion": 16 },
      "Platinum V": { "Diamond V": 2, "Champion V": 7, "Grand Champion": 14 },
      "Diamond V": { "Champion V": 5, "Grand Champion": 12 },
      "Champion V": { "Grand Champion": 7 },
    },
    "2s": {
      "Bronze V": { "Silver V": 0, "Gold V": 0, "Platinum V": 4, "Diamond V": 6, "Champion V": 10, "Grand Champion": 16 },
      "Silver V": { "Gold V": 0, "Platinum V": 4, "Diamond V": 6, "Champion V": 8, "Grand Champion": 14 },
      "Gold V": { "Platinum V": 2, "Diamond V": 4, "Champion V": 6, "Grand Champion": 12 },
      "Platinum V": { "Diamond V": 2, "Champion V": 4, "Grand Champion": 10 },
      "Diamond V": { "Champion V": 2, "Grand Champion": 8 },
      "Champion V": { "Grand Champion": 6 },
    },
    "Hoops": {
      "Bronze V": { "Silver V": 0, "Gold V": 0, "Platinum V": 4, "Diamond V": 6, "Champion V": 8, "Grand Champion": 14 },
      "Silver V": { "Gold V": 0, "Platinum V": 4, "Diamond V": 6, "Champion V": 8, "Grand Champion": 12 },
      "Gold V": { "Platinum V": 2, "Diamond V": 4, "Champion V": 6, "Grand Champion": 10 },
      "Platinum V": { "Diamond V": 2, "Champion V": 4, "Grand Champion": 8 },
      "Diamond V": { "Champion V": 2, "Grand Champion": 6 },
      "Champion V": { "Grand Champion": 4 },
    },
  }

  const calculatePrice = () => {
    if (!currentRank || !desiredRank || currentRank === desiredRank) return 0
    const modePrices = rlssPrices[gameMode as keyof typeof rlssPrices]
    if (!modePrices || !modePrices[currentRank as keyof typeof modePrices]) return 0
    const price = modePrices[currentRank as keyof typeof modePrices][desiredRank as keyof typeof modePrices[keyof typeof modePrices]]
    return typeof price === "number" ? price : 0
  }

  const calculateTotal = () => {
    let total = calculatePrice()
    if (duoQueue) total *= 1.3
    if (expressPriority) total *= 1.2
    return Math.round(total * 100) / 100
  }

  const handleAddToCart = () => {
    const total = calculateTotal()
    if (total === 0) return

    addToCart({
      id: "",
      game: "rocket-league-sideswipe",
      gameName: "Rocket League Sideswipe",
      service: "Rank Boost",
      currentRank,
      desiredRank,
      mode: gameMode,
      price: total,
      image: "/imgs/jogos/rlss-wide_2560x1440-12012d8c7119d135c1f5894ac2b0de07.png",
    })
  }

  return (
    <div className="space-y-6">
      {/* Game Mode Selection */}
      <div className="glass rounded-2xl p-4 border border-purple-500/20">
        <h3 className="text-white font-semibold mb-4">Modo de Jogo</h3>
        <div className="flex gap-3">
          {["1s", "2s", "Hoops"].map((mode) => (
            <button
              key={mode}
              onClick={() => setGameMode(mode)}
              className={`px-4 py-2 rounded-xl transition-all duration-300 ${
                gameMode === mode
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]"
                  : "glass text-gray-400 hover:text-white"
              }`}
            >
              {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Rank Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current Rank */}
        <div className="glass rounded-2xl p-4 border border-purple-500/20">
          <h3 className="text-white font-semibold mb-4">Rank Atual</h3>
          <div className="grid grid-cols-1 gap-2">
            {ranks.map((rank) => (
              <button
                key={rank}
                onClick={() => setCurrentRank(rank)}
                className={`p-3 rounded-xl transition-all duration-300 ${
                  currentRank === rank
                    ? "border-2 ring-2"
                    : "glass border border-purple-500/20 hover:border-purple-500/40"
                }`}
                style={currentRank === rank ? {
                  borderColor: getRankColor(rank),
                  boxShadow: `0 0 20px ${getRankColor(rank)}40`
                } : {}}
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12">
                    <Image
                      src={rankImages[rank]}
                      alt={rank}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                  <span className="text-white font-medium">{rank}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Desired Rank */}
        <div className="glass rounded-2xl p-4 border border-purple-500/20">
          <h3 className="text-white font-semibold mb-4">Rank Desejado</h3>
          <div className="grid grid-cols-1 gap-2">
            {ranks.map((rank) => (
              <button
                key={rank}
                onClick={() => setDesiredRank(rank)}
                className={`p-3 rounded-xl transition-all duration-300 ${
                  desiredRank === rank
                    ? "border-2 ring-2"
                    : "glass border border-purple-500/20 hover:border-purple-500/40"
                }`}
                style={desiredRank === rank ? {
                  borderColor: getRankColor(rank),
                  boxShadow: `0 0 20px ${getRankColor(rank)}40`
                } : {}}
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12">
                    <Image
                      src={rankImages[rank]}
                      alt={rank}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                  <span className="text-white font-medium">{rank}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modifiers */}
      <div className="glass rounded-2xl p-4 border border-purple-500/20">
        <h3 className="text-white font-semibold mb-4">Modificadores</h3>
        <div className="space-y-3">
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
                ${calculateTotal()}
              </span>
              <button
                onClick={handleAddToCart}
                disabled={!currentRank || !desiredRank || calculateTotal() === 0}
                className="btn-primary px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Adicionar ao Carrinho
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
