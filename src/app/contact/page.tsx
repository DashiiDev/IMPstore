export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#313338] text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Contact Us
        </h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Get in Touch</h2>
            <p className="text-gray-300 mb-6">
              Have questions or need support? We're here to help! Choose the best way to reach us below.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Support Chat</h2>
            <div className="bg-[#2b2d31] p-6 rounded-lg border border-[#404249]">
              <p className="text-gray-300 mb-4">
                The fastest way to get help is through our live chat system. Available 24/7 for all customers.
              </p>
              <a
                href="/my-chats"
                className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-semibold transition-colors"
              >
                Open Support Chat
              </a>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Email Support</h2>
            <div className="bg-[#2b2d31] p-6 rounded-lg border border-[#404249]">
              <p className="text-gray-300 mb-2">
                For general inquiries, partnership opportunities, or detailed questions:
              </p>
              <a
                href="mailto:support@impulsestore.vercel.app"
                className="text-purple-400 hover:text-purple-300 transition-colors"
              >
                support@impulsestore.vercel.app
              </a>
              <p className="text-gray-400 text-sm mt-4">
                Response time: 24-48 hours
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Response Times</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#404249]">
                <h3 className="text-white font-semibold mb-2">Live Chat</h3>
                <p className="text-gray-300 text-sm">1-2 hours</p>
              </div>
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#404249]">
                <h3 className="text-white font-semibold mb-2">Email</h3>
                <p className="text-gray-300 text-sm">24-48 hours</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Common Issues</h2>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-start gap-3">
                <span className="text-purple-400">•</span>
                <span><strong>Order Status:</strong> Check your chat for real-time updates</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-purple-400">•</span>
                <span><strong>Payment Issues:</strong> Contact support with your order ID</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-purple-400">•</span>
                <span><strong>Account Access:</strong> Reach out immediately if you can't access your account</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-purple-400">•</span>
                <span><strong>Refund Requests:</strong> See our Refund Policy or contact support</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">Business Inquiries</h2>
            <p className="text-gray-300">
              For partnership opportunities, bulk orders, or business inquiries, please email us with the subject line "Business Inquiry".
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
