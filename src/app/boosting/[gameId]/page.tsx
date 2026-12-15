"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"
import RLCalculator from "@/components/RLCalculator"
import RLSSCalculator from "@/components/RLSSCalculator"

export default function BoostingPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useParams()
  const gameId = params.gameId as string

  useEffect(() => {
    if (!session) {
      router.push("/")
    }
  }, [session, router])

  if (!session) return null

  return (
    <div className="min-h-screen pt-24 pb-32 px-4">
      <div className="container mx-auto max-w-6xl">
        {gameId === "rocket-league" ? (
          <RLCalculator onPurchase={() => {}} />
        ) : (
          <RLSSCalculator onPurchase={() => {}} />
        )}
      </div>
    </div>
  )
}
