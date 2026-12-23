export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#313338] text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          How It Works
        </h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Simple 4-Step Process</h2>
            <p className="text-gray-300 mb-6">
              Getting your boost is easy! Follow these simple steps to climb the ranks.
            </p>
          </section>

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                1
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-2">Choose Your Service</h3>
                <p className="text-gray-300">
                  Browse our boosting services for Rocket League or Rocket League Sideswipe. Select your current rank and desired rank. Our calculator will show you the exact price.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                2
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-2">Complete Your Purchase</h3>
                <p className="text-gray-300">
                  Add any extra services if needed (Express Priority, Discord Stream, etc.) and proceed to checkout. We use Stripe for secure payments.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                3
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-2">Provide Account Details</h3>
                <p className="text-gray-300">
                  After payment, you'll be connected to a dedicated chat. Provide your account credentials (email/password) securely to your assigned booster.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                4
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-2">Watch Your Rank Climb</h3>
                <p className="text-gray-300">
                  Your booster will start working on your order immediately. Track real-time progress through the chat system. Once complete, enjoy your new rank!
                </p>
              </div>
            </div>
          </div>

          <section className="mt-12">
            <h2 className="text-2xl font-semibold text-white mb-4">During the Boost</h2>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-start gap-3">
                <span className="text-purple-400">✓</span>
                <span>Track progress in real-time through your chat</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-purple-400">✓</span>
                <span>Communicate directly with your booster</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-purple-400">✓</span>
                <span>Pause or resume the boost if needed</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-purple-400">✓</span>
                <span>24/7 support available</span>
              </li>
            </ul>
          </section>

          <section className="mt-12">
            <h2 className="text-2xl font-semibold text-white mb-4">Security Measures</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#404249]">
                <h3 className="text-white font-semibold mb-2">🔒 Account Security</h3>
                <p className="text-gray-300 text-sm">Your credentials are only shared with your assigned booster and never stored permanently.</p>
              </div>
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#404249]">
                <h3 className="text-white font-semibold mb-2">🛡️ No Cheats</h3>
                <p className="text-gray-300 text-sm">All boosting is done manually by experienced players. No software or hacks are ever used.</p>
              </div>
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#404249]">
                <h3 className="text-white font-semibold mb-2">🌐 VPN Protection</h3>
                <p className="text-gray-300 text-sm">Boosters use VPNs to match your location and protect your account's security.</p>
              </div>
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#404249]">
                <h3 className="text-white font-semibold mb-2">💳 Secure Payments</h3>
                <p className="text-gray-300 text-sm">All payments are processed through Stripe with bank-level encryption.</p>
              </div>
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-2xl font-semibold text-white mb-4">Ready to Start?</h2>
            <p className="text-gray-300 mb-4">
              Browse our services and get your boost today!
            </p>
            <a
              href="/boosting/rocket-league"
              className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-semibold transition-colors"
            >
              Get Started Now
            </a>
          </section>
        </div>
      </div>
    </div>
  )
}
