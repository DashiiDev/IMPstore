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

  // Complete price table for 1s mode
  const prices1s: Record<string, Record<string, number>> = {
    "Bronze 5": {
      "Grand Champion": 20,
      "Champion 5": 8, "Champion 4": 8, "Champion 3": 8, "Champion 2": 8, "Champion 1": 8,
      "Diamond 5": 3, "Diamond 4": 3, "Diamond 3": 3, "Diamond 2": 3, "Diamond 1": 3,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 4": {
      "Grand Champion": 21.15,
      "Champion 5": 9.15, "Champion 4": 9.13, "Champion 3": 9.11, "Champion 2": 9.09, "Champion 1": 9.07,
      "Diamond 5": 4.15, "Diamond 4": 4.13, "Diamond 3": 4.11, "Diamond 2": 4.09, "Diamond 1": 4.07,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 3": {
      "Grand Champion": 21.25,
      "Champion 5": 9.25, "Champion 4": 9.23, "Champion 3": 9.21, "Champion 2": 9.19, "Champion 1": 9.17,
      "Diamond 5": 4.25, "Diamond 4": 4.23, "Diamond 3": 4.21, "Diamond 2": 4.19, "Diamond 1": 4.17,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 2": {
      "Grand Champion": 21.35,
      "Champion 5": 9.35, "Champion 4": 9.33, "Champion 3": 9.31, "Champion 2": 9.29, "Champion 1": 9.27,
      "Diamond 5": 4.35, "Diamond 4": 4.33, "Diamond 3": 4.31, "Diamond 2": 4.29, "Diamond 1": 4.27,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 1": {
      "Grand Champion": 21.45,
      "Champion 5": 9.45, "Champion 4": 9.43, "Champion 3": 9.41, "Champion 2": 9.39, "Champion 1": 9.37,
      "Diamond 5": 4.45, "Diamond 4": 4.43, "Diamond 3": 4.41, "Diamond 2": 4.39, "Diamond 1": 4.37,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Silver 5": {
      "Grand Champion": 18,
      "Champion 5": 7, "Champion 4": 7, "Champion 3": 7, "Champion 2": 7, "Champion 1": 7,
      "Diamond 5": 2, "Diamond 4": 2, "Diamond 3": 2, "Diamond 2": 2, "Diamond 1": 2,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 4": {
      "Grand Champion": 19.15,
      "Champion 5": 8.15, "Champion 4": 8.13, "Champion 3": 8.11, "Champion 2": 8.09, "Champion 1": 8.07,
      "Diamond 5": 3.15, "Diamond 4": 3.13, "Diamond 3": 3.11, "Diamond 2": 3.09, "Diamond 1": 3.07,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 3": {
      "Grand Champion": 19.25,
      "Champion 5": 8.25, "Champion 4": 8.23, "Champion 3": 8.21, "Champion 2": 8.19, "Champion 1": 8.17,
      "Diamond 5": 3.25, "Diamond 4": 3.23, "Diamond 3": 3.21, "Diamond 2": 3.19, "Diamond 1": 3.17,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 2": {
      "Grand Champion": 19.35,
      "Champion 5": 8.35, "Champion 4": 8.33, "Champion 3": 8.31, "Champion 2": 8.29, "Champion 1": 8.27,
      "Diamond 5": 3.35, "Diamond 4": 3.33, "Diamond 3": 3.31, "Diamond 2": 3.29, "Diamond 1": 3.27,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 1": {
      "Grand Champion": 19.45,
      "Champion 5": 8.45, "Champion 4": 8.43, "Champion 3": 8.41, "Champion 2": 8.39, "Champion 1": 8.37,
      "Diamond 5": 3.45, "Diamond 4": 3.43, "Diamond 3": 3.41, "Diamond 2": 3.39, "Diamond 1": 3.37,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Gold 5": {
      "Grand Champion": 16,
      "Champion 5": 6, "Champion 4": 6, "Champion 3": 6, "Champion 2": 6, "Champion 1": 6,
      "Diamond 5": 1.5, "Diamond 4": 1.5, "Diamond 3": 1.5, "Diamond 2": 1.5, "Diamond 1": 1.5,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 4": {
      "Grand Champion": 17.15,
      "Champion 5": 7.15, "Champion 4": 7.13, "Champion 3": 7.11, "Champion 2": 7.09, "Champion 1": 7.07,
      "Diamond 5": 2.65, "Diamond 4": 2.63, "Diamond 3": 2.61, "Diamond 2": 2.59, "Diamond 1": 2.57,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 3": {
      "Grand Champion": 17.25,
      "Champion 5": 7.25, "Champion 4": 7.23, "Champion 3": 7.21, "Champion 2": 7.19, "Champion 1": 7.17,
      "Diamond 5": 2.75, "Diamond 4": 2.73, "Diamond 3": 2.71, "Diamond 2": 2.69, "Diamond 1": 2.67,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 2": {
      "Grand Champion": 17.35,
      "Champion 5": 7.35, "Champion 4": 7.33, "Champion 3": 7.31, "Champion 2": 7.29, "Champion 1": 7.27,
      "Diamond 5": 2.85, "Diamond 4": 2.83, "Diamond 3": 2.81, "Diamond 2": 2.79, "Diamond 1": 2.77,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 1": {
      "Grand Champion": 17.45,
      "Champion 5": 7.45, "Champion 4": 7.43, "Champion 3": 7.41, "Champion 2": 7.39, "Champion 1": 7.37,
      "Diamond 5": 2.95, "Diamond 4": 2.93, "Diamond 3": 2.91, "Diamond 2": 2.89, "Diamond 1": 2.87,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Platinum 5": {
      "Grand Champion": 14,
      "Champion 5": 5, "Champion 4": 5, "Champion 3": 5, "Champion 2": 5, "Champion 1": 5,
      "Diamond 5": 0.5, "Diamond 4": 0.5, "Diamond 3": 0.5, "Diamond 2": 0.5, "Diamond 1": 0.5,
    },
    "Platinum 4": {
      "Grand Champion": 15.15,
      "Champion 5": 6.15, "Champion 4": 6.13, "Champion 3": 6.11, "Champion 2": 6.09, "Champion 1": 6.07,
      "Diamond 5": 1.65, "Diamond 4": 1.63, "Diamond 3": 1.61, "Diamond 2": 1.59, "Diamond 1": 1.57,
    },
    "Platinum 3": {
      "Grand Champion": 15.25,
      "Champion 5": 6.25, "Champion 4": 6.23, "Champion 3": 6.21, "Champion 2": 6.19, "Champion 1": 6.17,
      "Diamond 5": 1.75, "Diamond 4": 1.73, "Diamond 3": 1.71, "Diamond 2": 1.69, "Diamond 1": 1.67,
    },
    "Platinum 2": {
      "Grand Champion": 15.35,
      "Champion 5": 6.35, "Champion 4": 6.33, "Champion 3": 6.31, "Champion 2": 6.29, "Champion 1": 6.27,
      "Diamond 5": 1.85, "Diamond 4": 1.83, "Diamond 3": 1.81, "Diamond 2": 1.79, "Diamond 1": 1.77,
    },
    "Platinum 1": {
      "Grand Champion": 15.45,
      "Champion 5": 6.45, "Champion 4": 6.43, "Champion 3": 6.41, "Champion 2": 6.39, "Champion 1": 6.37,
      "Diamond 5": 1.95, "Diamond 4": 1.93, "Diamond 3": 1.91, "Diamond 2": 1.89, "Diamond 1": 1.87,
    },
    "Diamond 5": {
      "Grand Champion": 12,
      "Champion 5": 4, "Champion 4": 4, "Champion 3": 4, "Champion 2": 4, "Champion 1": 4,
    },
    "Diamond 4": {
      "Grand Champion": 13.15,
      "Champion 5": 5.15, "Champion 4": 5.13, "Champion 3": 5.11, "Champion 2": 5.09, "Champion 1": 5.07,
    },
    "Diamond 3": {
      "Grand Champion": 13.25,
      "Champion 5": 5.25, "Champion 4": 5.23, "Champion 3": 5.21, "Champion 2": 5.19, "Champion 1": 5.17,
    },
    "Diamond 2": {
      "Grand Champion": 13.35,
      "Champion 5": 5.35, "Champion 4": 5.33, "Champion 3": 5.31, "Champion 2": 5.29, "Champion 1": 5.27,
    },
    "Diamond 1": {
      "Grand Champion": 13.45,
      "Champion 5": 5.45, "Champion 4": 5.43, "Champion 3": 5.41, "Champion 2": 5.39, "Champion 1": 5.37,
    },
    "Champion 5": { "Grand Champion": 7 },
    "Champion 4": { "Grand Champion": 8.15 },
    "Champion 3": { "Grand Champion": 8.25 },
    "Champion 2": { "Grand Champion": 8.35 },
    "Champion 1": { "Grand Champion": 8.45 },
  }

  // Complete price table for 2s mode
  const prices2s: Record<string, Record<string, number>> = {
    "Bronze 5": {
      "Grand Champion": 16,
      "Champion 5": 6, "Champion 4": 6, "Champion 3": 6, "Champion 2": 6, "Champion 1": 6,
      "Diamond 5": 2.4, "Diamond 4": 2.4, "Diamond 3": 2.4, "Diamond 2": 2.4, "Diamond 1": 2.4,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 4": {
      "Grand Champion": 17.15,
      "Champion 5": 7.15, "Champion 4": 7.13, "Champion 3": 7.11, "Champion 2": 7.09, "Champion 1": 7.07,
      "Diamond 5": 3.55, "Diamond 4": 3.53, "Diamond 3": 3.51, "Diamond 2": 3.49, "Diamond 1": 3.47,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 3": {
      "Grand Champion": 17.25,
      "Champion 5": 7.25, "Champion 4": 7.23, "Champion 3": 7.21, "Champion 2": 7.19, "Champion 1": 7.17,
      "Diamond 5": 3.65, "Diamond 4": 3.63, "Diamond 3": 3.61, "Diamond 2": 3.59, "Diamond 1": 3.57,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 2": {
      "Grand Champion": 17.35,
      "Champion 5": 7.35, "Champion 4": 7.33, "Champion 3": 7.31, "Champion 2": 7.29, "Champion 1": 7.27,
      "Diamond 5": 3.75, "Diamond 4": 3.73, "Diamond 3": 3.71, "Diamond 2": 3.69, "Diamond 1": 3.67,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 1": {
      "Grand Champion": 17.45,
      "Champion 5": 7.45, "Champion 4": 7.43, "Champion 3": 7.41, "Champion 2": 7.39, "Champion 1": 7.37,
      "Diamond 5": 3.85, "Diamond 4": 3.83, "Diamond 3": 3.81, "Diamond 2": 3.79, "Diamond 1": 3.77,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Silver 5": {
      "Grand Champion": 14,
      "Champion 5": 5, "Champion 4": 5, "Champion 3": 5, "Champion 2": 5, "Champion 1": 5,
      "Diamond 5": 2, "Diamond 4": 2, "Diamond 3": 2, "Diamond 2": 2, "Diamond 1": 2,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 4": {
      "Grand Champion": 15.15,
      "Champion 5": 6.15, "Champion 4": 6.13, "Champion 3": 6.11, "Champion 2": 6.09, "Champion 1": 6.07,
      "Diamond 5": 3.15, "Diamond 4": 3.13, "Diamond 3": 3.11, "Diamond 2": 3.09, "Diamond 1": 3.07,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 3": {
      "Grand Champion": 15.25,
      "Champion 5": 6.25, "Champion 4": 6.23, "Champion 3": 6.21, "Champion 2": 6.19, "Champion 1": 6.17,
      "Diamond 5": 3.25, "Diamond 4": 3.23, "Diamond 3": 3.21, "Diamond 2": 3.19, "Diamond 1": 3.17,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 2": {
      "Grand Champion": 15.35,
      "Champion 5": 6.35, "Champion 4": 6.33, "Champion 3": 6.31, "Champion 2": 6.29, "Champion 1": 6.27,
      "Diamond 5": 3.35, "Diamond 4": 3.33, "Diamond 3": 3.31, "Diamond 2": 3.29, "Diamond 1": 3.27,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 1": {
      "Grand Champion": 15.45,
      "Champion 5": 6.45, "Champion 4": 6.43, "Champion 3": 6.41, "Champion 2": 6.39, "Champion 1": 6.37,
      "Diamond 5": 3.45, "Diamond 4": 3.43, "Diamond 3": 3.41, "Diamond 2": 3.39, "Diamond 1": 3.37,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Gold 5": {
      "Grand Champion": 12,
      "Champion 5": 4, "Champion 4": 4, "Champion 3": 4, "Champion 2": 4, "Champion 1": 4,
      "Diamond 5": 1.6, "Diamond 4": 1.6, "Diamond 3": 1.6, "Diamond 2": 1.6, "Diamond 1": 1.6,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 4": {
      "Grand Champion": 13.15,
      "Champion 5": 5.15, "Champion 4": 5.13, "Champion 3": 5.11, "Champion 2": 5.09, "Champion 1": 5.07,
      "Diamond 5": 2.75, "Diamond 4": 2.73, "Diamond 3": 2.71, "Diamond 2": 2.69, "Diamond 1": 2.67,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 3": {
      "Grand Champion": 13.25,
      "Champion 5": 5.25, "Champion 4": 5.23, "Champion 3": 5.21, "Champion 2": 5.19, "Champion 1": 5.17,
      "Diamond 5": 2.85, "Diamond 4": 2.83, "Diamond 3": 2.81, "Diamond 2": 2.79, "Diamond 1": 2.77,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 2": {
      "Grand Champion": 13.35,
      "Champion 5": 5.35, "Champion 4": 5.33, "Champion 3": 5.31, "Champion 2": 5.29, "Champion 1": 5.27,
      "Diamond 5": 2.95, "Diamond 4": 2.93, "Diamond 3": 2.91, "Diamond 2": 2.89, "Diamond 1": 2.87,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 1": {
      "Grand Champion": 13.45,
      "Champion 5": 5.45, "Champion 4": 5.43, "Champion 3": 5.41, "Champion 2": 5.39, "Champion 1": 5.37,
      "Diamond 5": 3.05, "Diamond 4": 3.03, "Diamond 3": 3.01, "Diamond 2": 2.99, "Diamond 1": 2.97,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Platinum 5": {
      "Grand Champion": 10,
      "Champion 5": 3, "Champion 4": 3, "Champion 3": 3, "Champion 2": 3, "Champion 1": 3,
      "Diamond 5": 1.2, "Diamond 4": 1.2, "Diamond 3": 1.2, "Diamond 2": 1.2, "Diamond 1": 1.2,
    },
    "Platinum 4": {
      "Grand Champion": 11.15,
      "Champion 5": 4.15, "Champion 4": 4.13, "Champion 3": 4.11, "Champion 2": 4.09, "Champion 1": 4.07,
      "Diamond 5": 2.35, "Diamond 4": 2.33, "Diamond 3": 2.31, "Diamond 2": 2.29, "Diamond 1": 2.27,
    },
    "Platinum 3": {
      "Grand Champion": 11.25,
      "Champion 5": 4.25, "Champion 4": 4.23, "Champion 3": 4.21, "Champion 2": 4.19, "Champion 1": 4.17,
      "Diamond 5": 2.45, "Diamond 4": 2.43, "Diamond 3": 2.41, "Diamond 2": 2.39, "Diamond 1": 2.37,
    },
    "Platinum 2": {
      "Grand Champion": 11.35,
      "Champion 5": 4.35, "Champion 4": 4.33, "Champion 3": 4.31, "Champion 2": 4.29, "Champion 1": 4.27,
      "Diamond 5": 2.55, "Diamond 4": 2.53, "Diamond 3": 2.51, "Diamond 2": 2.49, "Diamond 1": 2.47,
    },
    "Platinum 1": {
      "Grand Champion": 11.45,
      "Champion 5": 4.45, "Champion 4": 4.43, "Champion 3": 4.41, "Champion 2": 4.39, "Champion 1": 4.37,
      "Diamond 5": 2.65, "Diamond 4": 2.63, "Diamond 3": 2.61, "Diamond 2": 2.59, "Diamond 1": 2.57,
    },
    "Diamond 5": {
      "Grand Champion": 8,
      "Champion 5": 2, "Champion 4": 2, "Champion 3": 2, "Champion 2": 2, "Champion 1": 2,
    },
    "Diamond 4": {
      "Grand Champion": 9.15,
      "Champion 5": 3.15, "Champion 4": 3.13, "Champion 3": 3.11, "Champion 2": 3.09, "Champion 1": 3.07,
    },
    "Diamond 3": {
      "Grand Champion": 9.25,
      "Champion 5": 3.25, "Champion 4": 3.23, "Champion 3": 3.21, "Champion 2": 3.19, "Champion 1": 3.17,
    },
    "Diamond 2": {
      "Grand Champion": 9.35,
      "Champion 5": 3.35, "Champion 4": 3.33, "Champion 3": 3.31, "Champion 2": 3.29, "Champion 1": 3.27,
    },
    "Diamond 1": {
      "Grand Champion": 9.45,
      "Champion 5": 3.45, "Champion 4": 3.43, "Champion 3": 3.41, "Champion 2": 3.39, "Champion 1": 3.37,
    },
    "Champion 5": { "Grand Champion": 6 },
    "Champion 4": { "Grand Champion": 7.15 },
    "Champion 3": { "Grand Champion": 7.25 },
    "Champion 2": { "Grand Champion": 7.35 },
    "Champion 1": { "Grand Champion": 7.45 },
  }

  // Complete price table for Heatseeker mode
  const pricesHeatseeker: Record<string, Record<string, number>> = {
    "Bronze 5": {
      "Grand Champion": 14,
      "Champion 5": 5.6, "Champion 4": 5.6, "Champion 3": 5.6, "Champion 2": 5.6, "Champion 1": 5.6,
      "Diamond 5": 2.24, "Diamond 4": 2.24, "Diamond 3": 2.24, "Diamond 2": 2.24, "Diamond 1": 2.24,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 4": {
      "Grand Champion": 15.15,
      "Champion 5": 6.75, "Champion 4": 6.73, "Champion 3": 6.71, "Champion 2": 6.69, "Champion 1": 6.67,
      "Diamond 5": 3.39, "Diamond 4": 3.37, "Diamond 3": 3.35, "Diamond 2": 3.33, "Diamond 1": 3.31,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 3": {
      "Grand Champion": 15.25,
      "Champion 5": 6.85, "Champion 4": 6.83, "Champion 3": 6.81, "Champion 2": 6.79, "Champion 1": 6.77,
      "Diamond 5": 3.49, "Diamond 4": 3.47, "Diamond 3": 3.45, "Diamond 2": 3.43, "Diamond 1": 3.41,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 2": {
      "Grand Champion": 15.35,
      "Champion 5": 6.95, "Champion 4": 6.93, "Champion 3": 6.91, "Champion 2": 6.89, "Champion 1": 6.87,
      "Diamond 5": 3.59, "Diamond 4": 3.57, "Diamond 3": 3.55, "Diamond 2": 3.53, "Diamond 1": 3.51,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Bronze 1": {
      "Grand Champion": 15.45,
      "Champion 5": 7.05, "Champion 4": 7.03, "Champion 3": 7.01, "Champion 2": 6.99, "Champion 1": 6.97,
      "Diamond 5": 3.69, "Diamond 4": 3.67, "Diamond 3": 3.65, "Diamond 2": 3.63, "Diamond 1": 3.61,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
      "Silver 5": 0, "Silver 4": 0, "Silver 3": 0, "Silver 2": 0, "Silver 1": 0,
    },
    "Silver 5": {
      "Grand Champion": 12,
      "Champion 5": 4.8, "Champion 4": 4.8, "Champion 3": 4.8, "Champion 2": 4.8, "Champion 1": 4.8,
      "Diamond 5": 1.92, "Diamond 4": 1.92, "Diamond 3": 1.92, "Diamond 2": 1.92, "Diamond 1": 1.92,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 4": {
      "Grand Champion": 13.15,
      "Champion 5": 5.95, "Champion 4": 5.93, "Champion 3": 5.91, "Champion 2": 5.89, "Champion 1": 5.87,
      "Diamond 5": 3.07, "Diamond 4": 3.05, "Diamond 3": 3.03, "Diamond 2": 3.01, "Diamond 1": 2.99,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 3": {
      "Grand Champion": 13.25,
      "Champion 5": 6.05, "Champion 4": 6.03, "Champion 3": 6.01, "Champion 2": 5.99, "Champion 1": 5.97,
      "Diamond 5": 3.17, "Diamond 4": 3.15, "Diamond 3": 3.13, "Diamond 2": 3.11, "Diamond 1": 3.09,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 2": {
      "Grand Champion": 13.35,
      "Champion 5": 6.15, "Champion 4": 6.13, "Champion 3": 6.11, "Champion 2": 6.09, "Champion 1": 6.07,
      "Diamond 5": 3.27, "Diamond 4": 3.25, "Diamond 3": 3.23, "Diamond 2": 3.21, "Diamond 1": 3.19,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Silver 1": {
      "Grand Champion": 13.45,
      "Champion 5": 6.25, "Champion 4": 6.23, "Champion 3": 6.21, "Champion 2": 6.19, "Champion 1": 6.17,
      "Diamond 5": 3.37, "Diamond 4": 3.35, "Diamond 3": 3.33, "Diamond 2": 3.31, "Diamond 1": 3.29,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
      "Gold 5": 0, "Gold 4": 0, "Gold 3": 0, "Gold 2": 0, "Gold 1": 0,
    },
    "Gold 5": {
      "Grand Champion": 10,
      "Champion 5": 4, "Champion 4": 4, "Champion 3": 4, "Champion 2": 4, "Champion 1": 4,
      "Diamond 5": 1.6, "Diamond 4": 1.6, "Diamond 3": 1.6, "Diamond 2": 1.6, "Diamond 1": 1.6,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 4": {
      "Grand Champion": 11.15,
      "Champion 5": 5.15, "Champion 4": 5.13, "Champion 3": 5.11, "Champion 2": 5.09, "Champion 1": 5.07,
      "Diamond 5": 2.75, "Diamond 4": 2.73, "Diamond 3": 2.71, "Diamond 2": 2.69, "Diamond 1": 2.67,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 3": {
      "Grand Champion": 11.25,
      "Champion 5": 5.25, "Champion 4": 5.23, "Champion 3": 5.21, "Champion 2": 5.19, "Champion 1": 5.17,
      "Diamond 5": 2.85, "Diamond 4": 2.83, "Diamond 3": 2.81, "Diamond 2": 2.79, "Diamond 1": 2.77,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 2": {
      "Grand Champion": 11.35,
      "Champion 5": 5.35, "Champion 4": 5.33, "Champion 3": 5.31, "Champion 2": 5.29, "Champion 1": 5.27,
      "Diamond 5": 2.95, "Diamond 4": 2.93, "Diamond 3": 2.91, "Diamond 2": 2.89, "Diamond 1": 2.87,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Gold 1": {
      "Grand Champion": 11.45,
      "Champion 5": 5.45, "Champion 4": 5.43, "Champion 3": 5.41, "Champion 2": 5.39, "Champion 1": 5.37,
      "Diamond 5": 3.05, "Diamond 4": 3.03, "Diamond 3": 3.01, "Diamond 2": 2.99, "Diamond 1": 2.97,
      "Platinum 5": 0, "Platinum 4": 0, "Platinum 3": 0, "Platinum 2": 0, "Platinum 1": 0,
    },
    "Platinum 5": {
      "Grand Champion": 8,
      "Champion 5": 3.2, "Champion 4": 3.2, "Champion 3": 3.2, "Champion 2": 3.2, "Champion 1": 3.2,
      "Diamond 5": 1.28, "Diamond 4": 1.28, "Diamond 3": 1.28, "Diamond 2": 1.28, "Diamond 1": 1.28,
    },
    "Platinum 4": {
      "Grand Champion": 9.15,
      "Champion 5": 4.35, "Champion 4": 4.33, "Champion 3": 4.31, "Champion 2": 4.29, "Champion 1": 4.27,
      "Diamond 5": 2.43, "Diamond 4": 2.41, "Diamond 3": 2.39, "Diamond 2": 2.37, "Diamond 1": 2.35,
    },
    "Platinum 3": {
      "Grand Champion": 9.25,
      "Champion 5": 4.45, "Champion 4": 4.43, "Champion 3": 4.41, "Champion 2": 4.39, "Champion 1": 4.37,
      "Diamond 5": 2.53, "Diamond 4": 2.51, "Diamond 3": 2.49, "Diamond 2": 2.47, "Diamond 1": 2.45,
    },
    "Platinum 2": {
      "Grand Champion": 9.35,
      "Champion 5": 4.55, "Champion 4": 4.53, "Champion 3": 4.51, "Champion 2": 4.49, "Champion 1": 4.47,
      "Diamond 5": 2.63, "Diamond 4": 2.61, "Diamond 3": 2.59, "Diamond 2": 2.57, "Diamond 1": 2.55,
    },
    "Platinum 1": {
      "Grand Champion": 9.45,
      "Champion 5": 4.65, "Champion 4": 4.63, "Champion 3": 4.61, "Champion 2": 4.59, "Champion 1": 4.57,
      "Diamond 5": 2.73, "Diamond 4": 2.71, "Diamond 3": 2.69, "Diamond 2": 2.67, "Diamond 1": 2.65,
    },
    "Diamond 5": {
      "Grand Champion": 6,
      "Champion 5": 2.4, "Champion 4": 2.4, "Champion 3": 2.4, "Champion 2": 2.4, "Champion 1": 2.4,
    },
    "Diamond 4": {
      "Grand Champion": 7.15,
      "Champion 5": 3.55, "Champion 4": 3.53, "Champion 3": 3.51, "Champion 2": 3.49, "Champion 1": 3.47,
    },
    "Diamond 3": {
      "Grand Champion": 7.25,
      "Champion 5": 3.65, "Champion 4": 3.63, "Champion 3": 3.61, "Champion 2": 3.59, "Champion 1": 3.57,
    },
    "Diamond 2": {
      "Grand Champion": 7.35,
      "Champion 5": 3.75, "Champion 4": 3.73, "Champion 3": 3.71, "Champion 2": 3.69, "Champion 1": 3.67,
    },
    "Diamond 1": {
      "Grand Champion": 7.45,
      "Champion 5": 3.85, "Champion 4": 3.83, "Champion 3": 3.81, "Champion 2": 3.79, "Champion 1": 3.77,
    },
    "Champion 5": { "Grand Champion": 4 },
    "Champion 4": { "Grand Champion": 5.15 },
    "Champion 3": { "Grand Champion": 5.25 },
    "Champion 2": { "Grand Champion": 5.35 },
    "Champion 1": { "Grand Champion": 5.45 },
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

  // Calculate price using complete table lookup
  const calculatePriceWithDivisions = (
    currentRank: string,
    desiredRank: string,
    priceTable: Record<string, Record<string, number>>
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

    // Check if we have exact price in table
    if (priceTable[currentRank]?.[desiredRank]) {
      return priceTable[currentRank][desiredRank]
    }

    // If not in table, return 0 (shouldn't happen with complete table)
    return 0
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

      let priceTable: Record<string, Record<string, number>>
      if (gameMode === "1s") priceTable = prices1s
      else if (gameMode === "2s") priceTable = prices2s
      else priceTable = pricesHeatseeker

      return calculatePriceWithDivisions(currentRank, desiredRank, priceTable)
    } else if (activeTab === "extras") {
      return extraServices[selectedExtra as keyof typeof extraServices] || 0
    }
    return 0
  }

  // Update fixed rank price when rank selection changes
  useEffect(() => {
    if (activeTab === "rank" && currentRank && desiredRank && currentRank !== desiredRank) {
      let priceTable: Record<string, Record<string, number>>
      if (gameMode === "1s") priceTable = prices1s
      else if (gameMode === "2s") priceTable = prices2s
      else priceTable = pricesHeatseeker

      const price = calculatePriceWithDivisions(currentRank, desiredRank, priceTable)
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

    if (!packageDescription) return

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

      // Handle free checkout
      if (data.freeCheckout) {
        window.location.href = data.redirectUrl
        return
      }

      // Handle Stripe checkout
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
