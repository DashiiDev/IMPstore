export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#313338] text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          About IMPulse Store
        </h1>
        
        <div className="space-y-8 text-gray-300">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Who We Are</h2>
            <p>
              IMPulse Store is a professional game boosting service dedicated to helping Rocket League and Rocket League Sideswipe players achieve their rank goals. We are a team of experienced boosters passionate about helping players climb the competitive ladder.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Our Mission</h2>
            <p>
              To provide fast, secure, and reliable boosting services while maintaining the highest standards of account safety and customer satisfaction. We believe every player deserves to reach their desired rank without the grind.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Why Choose Us</h2>
            <ul className="list-disc list-inside space-y-2">
              <li><strong className="text-purple-400">100% Secure:</strong> We never use cheats or third-party software</li>
              <li><strong className="text-purple-400">Fast Delivery:</strong> Most orders completed within 24-48 hours</li>
              <li><strong className="text-purple-400">Experienced Boosters:</strong> Top-tier players for your boost</li>
              <li><strong className="text-purple-400">24/7 Support:</strong> Always available to help you</li>
              <li><strong className="text-purple-400">Fair Pricing:</strong> Competitive rates for all ranks</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Our Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#404249]">
                <h3 className="text-white font-semibold mb-2">🚗 Rocket League Boosting</h3>
                <p className="text-sm">Rank boosting for all competitive ranks from Bronze to SSL</p>
              </div>
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#404249]">
                <h3 className="text-white font-semibold mb-2">📱 RL Sideswipe Boosting</h3>
                <p className="text-sm">Mobile boosting for 1s, 2s, and Heatseeker modes</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Our Values</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Integrity and honesty in all our dealings</li>
              <li>Respect for our customers and their accounts</li>
              <li>Commitment to excellence and continuous improvement</li>
              <li>Transparency in our pricing and services</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Get Started</h2>
            <p className="mb-4">
              Ready to climb the ranks? Browse our boosting services and get started today!
            </p>
            <a
              href="/boosting/rocket-league"
              className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-semibold transition-colors"
            >
              View Boosting Services
            </a>
          </section>
        </div>
      </div>
    </div>
  )
}
