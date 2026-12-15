"use client"

import { useState } from "react"
import Image from "next/image"

interface RLCalculatorProps {
  onPurchase: (details: any) => void
}

export default function RLCalculator({ onPurchase }: RLCalculatorProps) {
  const [activeTab, setActiveTab] = useState<"rank" | "division" | "md10" | "rewards" | "tournaments">("rank")
  const [gameMode, setGameMode] = useState<"2v2" | "3v3" | "1v1">("2v2")
  
  const handleGameModeChange = (mode: "2v2" | "3v3" | "1v1") => {
    setGameMode(mode)
  }
  
  // Rank Boost State
  const [currentRank, setCurrentRank] = useState("")
  const [desiredRank, setDesiredRank] = useState("")
  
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
  const [tournamentTitle, setTournamentTitle] = useState("")
  
  const ranks = [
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
  
  // 1v1 Prices
  const rankBoostPrices1v1 = {
    "Bronze 1": { "Gold 1": 6 },
    "Gold 1": { "Platinum 1": 6 },
    "Platinum 1": { "Diamond 1": 10 },
    "Diamond 1": { "Champion 1": 20 },
    "Champion 1": { "Champion 2": 15 },
    "Champion 2": { "Champion 3": 22 },
    "Champion 3": { "Grand Champion 1": 35 },
    "Grand Champion 1": { "SSL": "Consultar" },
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
    "GC Yellow": 15,
    "SSL White": 35,
  }
  
  // MD10 Prices
  const md10Prices = {
    "Unranked": 10,
    "Diamond": 8,
    "Champion": 12,
    "Grand Champion": 20,
  }
  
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
        // Calculate step by step
        const currentPrices = prices[currentRank as keyof typeof prices]
        if (currentPrices) {
          const price = currentPrices[desiredRank as keyof typeof currentPrices]
          if (typeof price === "number") {
            basePrice = price
          } else if (price === "Consultar") {
            return "Consultar"
          }
        }
      }
    } else if (activeTab === "division") {
      if (!divisionMMRRank) return 0
      
      const baseRank = divisionMMRRank.split(" ")[0]
      let key = baseRank
      
      if (baseRank === "Champion") {
        if (divisionMMRRank.includes("1") || divisionMMRRank.includes("2")) {
          key = "Champion 1-2"
        } else {
          key = "Champion 3"
        }
      }
      
      const prices = divisionMMRPrices[key as keyof typeof divisionMMRPrices]
      if (prices) {
        if (isDivisionMode) {
          basePrice = prices.division * divisionAmount
        } else {
          basePrice = prices.mmr * (mmrAmount / 100)
        }
      }
    } else if (activeTab === "rewards") {
      if (seasonRewardWins) {
        basePrice = seasonRewardPrices[seasonRewardWins as keyof typeof seasonRewardPrices] || 0
      }
    } else if (activeTab === "md10") {
      if (placementMatches) {
        basePrice = md10Prices[placementMatches as keyof typeof md10Prices] || 0
      }
    }
    
    // Apply modifiers
    let finalPrice = basePrice
    if (duoQueue) finalPrice *= 1.3
    if (expressPriority) finalPrice *= 1.2
    
    return Math.round(finalPrice * 100) / 100
  }
  
  const totalPrice = calculatePrice()
  
  const tabs = [
    { id: "rank", label: "Subir de Rank" },
    { id: "division", label: "Por Divisão / MMR" },
    { id: "md10", label: "MD10 (Partidas de Calibração)" },
    { id: "rewards", label: "Recompensas de Temporada" },
    { id: "tournaments", label: "Torneios" },
  ]
  
  return (
    <div className="glass rounded-2xl p-6">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Current Rank */}
          <div className="glass rounded-2xl p-4">
            <h3 className="text-white font-semibold mb-4">Rank Atual</h3>
            <div className="grid grid-cols-4 gap-2 max-h-[400px] overflow-y-auto pr-2">
              {ranks.map((rank) => (
                <button
                  key={rank}
                  onClick={() => setCurrentRank(rank)}
                  className={`rank-card p-2 ${currentRank === rank ? 'selected' : ''}`}
                  style={currentRank === rank ? { borderColor: getRankColor(rank) } : {}}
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
          <div className="glass rounded-2xl p-4">
            <h3 className="text-white font-semibold mb-4">Rank Desejado</h3>
            <div className="grid grid-cols-4 gap-2 max-h-[400px] overflow-y-auto pr-2">
              {ranks.map((rank) => (
                <button
                  key={rank}
                  onClick={() => setDesiredRank(rank)}
                  className={`rank-card p-2 ${desiredRank === rank ? 'selected' : ''}`}
                  style={desiredRank === rank ? { borderColor: getRankColor(rank) } : {}}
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
      )}
      
      {activeTab === "division" && (
        <div className="space-y-6">
          <div>
            <h3 className="text-white font-semibold mb-4">Elo Atual</h3>
            <select
              value={divisionMMRRank}
              onChange={(e) => setDivisionMMRRank(e.target.value)}
              className="w-full bg-gray-800 text-white px-4 py-3 rounded-xl border border-gray-700 focus:border-purple-500 focus:outline-none"
            >
              <option value="">Selecione seu elo</option>
              {["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion 1", "Champion 2", "Champion 3", "Grand Champion 1", "Grand Champion 2", "Grand Champion 3"].map((rank) => (
                <option key={rank} value={rank}>{rank}</option>
              ))}
            </select>
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={() => setIsDivisionMode(true)}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                isDivisionMode ? "bg-purple-600 text-white" : "bg-gray-800 text-gray-400"
              }`}
            >
              Por Divisão
            </button>
            <button
              onClick={() => setIsDivisionMode(false)}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                !isDivisionMode ? "bg-purple-600 text-white" : "bg-gray-800 text-gray-400"
              }`}
            >
              Por MMR
            </button>
          </div>
          
          {isDivisionMode ? (
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Quantas Divisões: {divisionAmount}</label>
              <input
                type="range"
                min="1"
                max="10"
                value={divisionAmount}
                onChange={(e) => setDivisionAmount(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
            </div>
          ) : (
            <div>
              <label className="text-gray-400 text-sm mb-2 block">MMR: +{mmrAmount}</label>
              <input
                type="range"
                min="100"
                max="1000"
                step="100"
                value={mmrAmount}
                onChange={(e) => setMmrAmount(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
            </div>
          )}
        </div>
      )}
      
      {activeTab === "md10" && (
        <div className="space-y-4">
          <h3 className="text-white font-semibold mb-4">Placement Matches</h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(md10Prices).map(([rank, price]) => (
              <button
                key={rank}
                onClick={() => setPlacementMatches(rank)}
                className={`rank-card p-4 ${placementMatches === rank ? 'selected' : ''}`}
              >
                <p className="text-white font-semibold">{rank}</p>
                <p className="text-purple-300">${price}</p>
              </button>
            ))}
          </div>
        </div>
      )}
      
      {activeTab === "rewards" && (
        <div className="space-y-4">
          <h3 className="text-white font-semibold mb-4">Season Reward Wins (10 Vitórias)</h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(seasonRewardPrices).map(([rank, price]) => (
              <button
                key={rank}
                onClick={() => setSeasonRewardWins(rank)}
                className={`rank-card p-4 ${seasonRewardWins === rank ? 'selected' : ''}`}
              >
                <p className="text-white font-semibold">{rank}</p>
                <p className="text-purple-300">${price}</p>
              </button>
            ))}
          </div>
        </div>
      )}
      
      {activeTab === "tournaments" && (
        <div className="space-y-4">
          <h3 className="text-white font-semibold mb-4">Torneios Oficiais Psyonix</h3>
          <div className="grid grid-cols-2 gap-4">
            <button className="rank-card p-4">
              <p className="text-white font-semibold">Título Verde Champ</p>
              <p className="text-purple-300">$12</p>
            </button>
            <button className="rank-card p-4">
              <p className="text-white font-semibold">Título Verde GC</p>
              <p className="text-purple-300">$25</p>
            </button>
            <button className="rank-card p-4 col-span-2">
              <p className="text-white font-semibold">Título Brilhante 3 Vitórias</p>
              <p className="text-purple-300">Consultar Combo</p>
            </button>
          </div>
        </div>
      )}
      
      {/* Modifiers */}
      <div className="mt-6 pt-6 border-t border-gray-700">
        <h3 className="text-white font-semibold mb-4">Modificadores</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between glass-light rounded-xl p-4">
            <div>
              <p className="text-white font-semibold">🎮 Duo Queue</p>
              <p className="text-gray-400 text-sm">Jogar com booster (+30%)</p>
            </div>
            <button
              onClick={() => setDuoQueue(!duoQueue)}
              className={`w-14 h-8 rounded-full p-1 transition-colors ${duoQueue ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white transition-transform ${duoQueue ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          
          <div className="flex items-center justify-between glass-light rounded-xl p-4">
            <div>
              <p className="text-white font-semibold">🎥 Transmissão via Discord</p>
              <p className="text-gray-400 text-sm">Grátis</p>
            </div>
            <button
              onClick={() => setDiscordStream(!discordStream)}
              className={`w-14 h-8 rounded-full p-1 transition-colors ${discordStream ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white transition-transform ${discordStream ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          
          <div className="flex items-center justify-between glass-light rounded-xl p-4">
            <div>
              <p className="text-white font-semibold">⚡ Prioridade Express</p>
              <p className="text-gray-400 text-sm">Início imediato (+20%)</p>
            </div>
            <button
              onClick={() => setExpressPriority(!expressPriority)}
              className={`w-14 h-8 rounded-full p-1 transition-colors ${expressPriority ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white transition-transform ${expressPriority ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>
      
      {/* Modifiers */}
      <div className="mt-6 pt-6 border-t border-gray-700">
        <h3 className="text-white font-semibold mb-4">Modificadores</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between glass-light rounded-xl p-4">
            <div>
              <p className="text-white font-semibold">🎮 Duo Queue</p>
              <p className="text-gray-400 text-sm">Jogar com booster (+30%)</p>
            </div>
            <button
              onClick={() => setDuoQueue(!duoQueue)}
              className={`w-14 h-8 rounded-full p-1 transition-colors ${duoQueue ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white transition-transform ${duoQueue ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          
          <div className="flex items-center justify-between glass-light rounded-xl p-4">
            <div>
              <p className="text-white font-semibold">🎥 Transmissão via Discord</p>
              <p className="text-gray-400 text-sm">Grátis</p>
            </div>
            <button
              onClick={() => setDiscordStream(!discordStream)}
              className={`w-14 h-8 rounded-full p-1 transition-colors ${discordStream ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white transition-transform ${discordStream ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          
          <div className="flex items-center justify-between glass-light rounded-xl p-4">
            <div>
              <p className="text-white font-semibold">⚡ Prioridade Express</p>
              <p className="text-gray-400 text-sm">Início imediato (+20%)</p>
            </div>
            <button
              onClick={() => setExpressPriority(!expressPriority)}
              className={`w-14 h-8 rounded-full p-1 transition-colors ${expressPriority ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <div className={`w-6 h-6 rounded-full bg-white transition-transform ${expressPriority ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>
      
      {/* Fixed Order Summary */}
      <div className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-gray-700">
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
              <span className="text-gray-400 text-sm mr-2">Total:</span>
              <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                {typeof totalPrice === "string" ? totalPrice : `$${totalPrice}`}
              </span>
            </div>
            
            {/* Purchase Button */}
            <button
              onClick={() => onPurchase({ tab: activeTab, totalPrice, details: { currentRank, desiredRank, gameMode, modifiers: { duoQueue, discordStream, expressPriority } } })}
              disabled={!totalPrice || totalPrice === "Consultar"}
              className="btn-primary px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {totalPrice === "Consultar" ? "Consultar Diretamente" : "Comprar Agora"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
