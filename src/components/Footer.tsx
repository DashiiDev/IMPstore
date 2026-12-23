"use client"

import Link from "next/link"
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/Animations"

export default function Footer() {
  return (
    <footer className="bg-[#1f2023] border-t border-[#404249] py-8 mt-auto">
      <div className="max-w-6xl mx-auto px-6">
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <StaggerItem>
            <div>
              <h3 className="text-white font-bold text-lg mb-4">Impulse Store</h3>
              <p className="text-gray-400 text-sm">
                Professional boosting services for Rocket League and Rocket League Sideswipe.
              </p>
            </div>
          </StaggerItem>

          {/* Legal */}
          <StaggerItem>
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/terms" className="text-gray-400 hover:text-purple-400 text-sm transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-gray-400 hover:text-purple-400 text-sm transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/refunds" className="text-gray-400 hover:text-purple-400 text-sm transition-colors">
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>
          </StaggerItem>

          {/* Quick Links */}
          <StaggerItem>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/about" className="text-gray-400 hover:text-purple-400 text-sm transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="text-gray-400 hover:text-purple-400 text-sm transition-colors">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="text-gray-400 hover:text-purple-400 text-sm transition-colors">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-400 hover:text-purple-400 text-sm transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </StaggerItem>

          {/* Disclaimer */}
          <StaggerItem>
            <div>
              <h4 className="text-white font-semibold mb-4">Disclaimer</h4>
              <p className="text-gray-400 text-xs">
                Impulse Store is not affiliated with, endorsed by, or connected to Psyonix, Epic Games, or Rocket League. All game trademarks and assets belong to their respective owners.
              </p>
            </div>
          </StaggerItem>
        </StaggerContainer>

        <div className="mt-8 pt-6 border-t border-[#404249] text-center">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Impulse Store. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
