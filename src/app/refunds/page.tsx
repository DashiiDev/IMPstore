export default function RefundsPage() {
  return (
    <div className="min-h-screen bg-[#313338] text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Refund Policy
        </h1>
        
        <div className="space-y-6 text-gray-300">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">1. Refund Eligibility</h2>
            <p>We want you to be completely satisfied with our services. Refunds are evaluated on a case-by-case basis. You may be eligible for a refund if:</p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>The service was not started within 24 hours of purchase</li>
              <li>We are unable to complete the service due to technical issues on our end</li>
              <li>There was a significant delay in service delivery without proper communication</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">2. Non-Refundable Situations</h2>
            <p>Refunds are generally not available in the following situations:</p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Service has already been partially or fully completed</li>
              <li>You changed your mind after the service has started</li>
              <li>Your account was banned due to violations of game terms during boosting</li>
              <li>You provided incorrect account information that delayed the service</li>
              <li>You requested specific boosters or scheduling that caused delays</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">3. How to Request a Refund</h2>
            <p>To request a refund, please:</p>
            <ol className="list-decimal list-inside space-y-2 mt-2">
              <li>Contact our support team through the chat system</li>
              <li>Provide your order ID and reason for refund request</li>
              <li>Allow 2-3 business days for our team to review your request</li>
              <li>You will be notified of the decision via email or chat</li>
            </ol>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">4. Refund Process</h2>
            <p>If your refund is approved:</p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Refunds are processed back to the original payment method</li>
              <li>Stripe processing time may take 5-10 business days to appear in your account</li>
              <li>You will receive a confirmation email once the refund is processed</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">5. Partial Refunds</h2>
            <p>In some cases, partial refunds may be offered if the service was partially completed. The amount will be calculated based on the work completed.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">6. Service Modifications</h2>
            <p>If you need to modify your order (different rank, different timing), contact us before the service starts. Modifications after service has started may incur additional fees.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">7. Disputes</h2>
            <p>We encourage you to contact us directly before filing a dispute with your payment provider. Most issues can be resolved quickly through our support chat.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">8. Contact</h2>
            <p>For refund-related questions, please contact our support team through the chat system on our website.</p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-gray-700 text-sm text-gray-400">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  )
}
