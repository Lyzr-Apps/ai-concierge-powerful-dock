'use client'

import Link from 'next/link'
import { FiPhone, FiBarChart2 } from 'react-icons/fi'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#722F37] to-[#4a1f26] flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Logo and Title */}
        <div className="text-center mb-12">
          <div className="mb-6">
            <h1 className="text-6xl font-serif text-[#C9A227] mb-2">TAJ</h1>
            <p className="text-xl text-[#f5f5dc] font-light tracking-wider">HOTELS • RESORTS • PALACES</p>
          </div>
          <h2 className="text-3xl text-white font-light mb-4">Digital Concierge</h2>
          <p className="text-[#f5f5dc] text-lg max-w-2xl mx-auto">
            Experience world-class hospitality at your fingertips. Connect with our AI-powered concierge in your preferred language.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Guest Call Card */}
          <Link href="/call">
            <div className="bg-white/10 backdrop-blur-md rounded-lg p-8 border border-[#C9A227]/30 hover:border-[#C9A227] transition-all cursor-pointer group">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-[#C9A227]/20 flex items-center justify-center mb-4 group-hover:bg-[#C9A227]/30 transition-all">
                  <FiPhone className="w-10 h-10 text-[#C9A227]" />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-2">Start Call</h3>
                <p className="text-[#f5f5dc] mb-4">
                  Connect with our AI concierge for room bookings, service requests, or assistance
                </p>
                <div className="text-[#C9A227] font-medium">
                  Available in English, हिंदी, தமிழ்
                </div>
              </div>
            </div>
          </Link>

          {/* Operator Dashboard Card */}
          <Link href="/dashboard">
            <div className="bg-white/10 backdrop-blur-md rounded-lg p-8 border border-[#C9A227]/30 hover:border-[#C9A227] transition-all cursor-pointer group">
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-[#C9A227]/20 flex items-center justify-center mb-4 group-hover:bg-[#C9A227]/30 transition-all">
                  <FiBarChart2 className="w-10 h-10 text-[#C9A227]" />
                </div>
                <h3 className="text-2xl font-semibold text-white mb-2">Operator Dashboard</h3>
                <p className="text-[#f5f5dc] mb-4">
                  View and manage all guest requests, enquiries, and complaints
                </p>
                <div className="text-[#C9A227] font-medium">
                  Staff Access
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-[#f5f5dc]/60 text-sm">
            Powered by AI • Available 24/7 • Multilingual Support
          </p>
        </div>
      </div>
    </div>
  )
}
