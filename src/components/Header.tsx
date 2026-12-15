"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import SettingsIcon from "./SettingsIcon"

export default function Header() {
  const { data: session } = useSession()
  const router = useRouter()

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        {/* Logo */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-3"
        >
          <div className="relative w-10 h-10">
            <Image
              src="/imgs/Imp/pfp impulse.png"
              alt="IMPulse Store"
              fill
              className="rounded-full object-cover"
              unoptimized
            />
          </div>
          <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            IMPulse Store
          </h1>
        </button>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {session?.user ? (
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8">
                <Image
                  src={session.user.image || ""}
                  alt={session.user.name || "User"}
                  fill
                  className="rounded-full object-cover"
                  unoptimized
                />
              </div>
              <span className="text-white text-sm font-medium hidden sm:block">
                {session.user.name}
              </span>
            </div>
          ) : (
            <button
              onClick={() => router.push("/")}
              className="text-gray-400 hover:text-white text-sm font-medium transition-colors"
            >
              Login
            </button>
          )}
          <SettingsIcon />
        </div>
      </div>
    </header>
  )
}
