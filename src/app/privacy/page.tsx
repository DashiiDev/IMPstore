export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#313338] text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Privacy Policy
        </h1>
        
        <div className="space-y-6 text-gray-300">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">1. Information We Collect</h2>
            <p>We collect the following information to provide our services:</p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Account information (name, email, profile picture)</li>
              <li>Game account details (for boosting services)</li>
              <li>Payment information (processed securely through Stripe)</li>
              <li>Chat messages and support communications</li>
              <li>Order history and service records</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">2. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>To provide and deliver our boosting services</li>
              <li>To process payments through Stripe</li>
              <li>To communicate with you about your orders</li>
              <li>To improve our services and user experience</li>
              <li>To prevent fraud and ensure account security</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">3. Data Storage and Security</h2>
            <p>Your data is stored securely using Supabase and Stripe. We implement industry-standard security measures to protect your information. Your game account credentials are never stored permanently and are only used during the boosting period.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">4. Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li><strong>Stripe:</strong> For payment processing</li>
              <li><strong>NextAuth:</strong> For authentication (Google, Discord)</li>
              <li><strong>Supabase:</strong> For database and real-time communications</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">5. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Access your personal data</li>
              <li>Request deletion of your account and data</li>
              <li>Update your account information</li>
              <li>Opt-out of marketing communications</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">6. Cookies</h2>
            <p>We use cookies for authentication and to improve your browsing experience. You can manage cookie preferences through your browser settings.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">7. Children's Privacy</h2>
            <p>Our services are not intended for children under 13. We do not knowingly collect personal information from children under 13.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">8. Changes to This Policy</h2>
            <p>We may update this privacy policy from time to time. We will notify you of any significant changes by posting the new policy on our website.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">9. Contact Us</h2>
            <p>If you have any questions about this privacy policy, please contact us through our support chat or email.</p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-gray-700 text-sm text-gray-400">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  )
}
