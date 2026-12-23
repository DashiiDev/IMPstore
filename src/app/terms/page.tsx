export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#313338] text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Terms of Service
        </h1>
        
        <div className="space-y-6 text-gray-300">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">1. Acceptance of Terms</h2>
            <p>By accessing and using IMPulse Store, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">2. Services</h2>
            <p>IMPulse Store provides game boosting services for Rocket League and Rocket League Sideswipe. These services include rank boosting, account leveling, and related gaming services.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">3. User Responsibilities</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>You must be the owner of the account being boosted</li>
              <li>You must provide accurate account information</li>
              <li>You must not use our services for any illegal activities</li>
              <li>You must not share your account credentials with others during the boosting period</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">4. Payment Terms</h2>
            <p>All payments are processed through Stripe. By purchasing our services, you agree to Stripe's terms of service. Refunds are handled on a case-by-case basis.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">5. Disclaimer</h2>
            <p>IMPulse Store is not affiliated with, endorsed by, or connected to Psyonix, Epic Games, or Rocket League. All game trademarks and assets belong to their respective owners.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">6. Service Availability</h2>
            <p>We strive to provide uninterrupted service but cannot guarantee 100% availability. We reserve the right to modify or discontinue services at any time.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">7. Contact</h2>
            <p>For any questions regarding these terms, please contact us through our support chat or email.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">8. Changes to Terms</h2>
            <p>We reserve the right to modify these terms at any time. Continued use of the service constitutes acceptance of updated terms.</p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-gray-700 text-sm text-gray-400">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  )
}
