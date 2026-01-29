'use client'

import Link from 'next/link'
import { Phone, BarChart3 } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-6">
      <div className="max-w-5xl w-full">
        {/* Logo and Title */}
        <div className="text-center mb-16">
          <div className="mb-8">
            <h1 className="text-7xl font-serif text-taj-gold mb-3 tracking-wide">TAJ</h1>
            <p className="text-xl text-secondary tracking-widest uppercase" style={{ letterSpacing: '0.2em' }}>
              Hotels · Resorts · Palaces
            </p>
          </div>
          <h2 className="text-4xl text-primary font-light mb-6">Digital Concierge</h2>
          <p className="text-secondary text-lg max-w-2xl mx-auto leading-relaxed">
            Experience world-class hospitality at your fingertips. Connect with our AI-powered concierge in your preferred language.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Guest Call Card */}
          <Link href="/call">
            <div className="bg-secondary border border-theme rounded-lg p-10 hover:border-taj-gold transition-all cursor-pointer group h-full">
              <div className="flex flex-col items-center text-center h-full justify-between">
                <div className="w-24 h-24 rounded-full bg-taj-gold/10 flex items-center justify-center mb-6 group-hover:bg-taj-gold/20 transition-all">
                  <Phone className="w-12 h-12 text-taj-gold" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="text-3xl font-light text-primary mb-4">Start Call</h3>
                  <p className="text-secondary mb-6 leading-relaxed">
                    Connect with our AI concierge for room bookings, service requests, or assistance
                  </p>
                  <div className="text-taj-gold font-medium text-sm">
                    Available in English, हिंदी, தமிழ்
                  </div>
                </div>
              </div>
            </div>
          </Link>

          {/* Operator Dashboard Card */}
          <Link href="/dashboard">
            <div className="bg-secondary border border-theme rounded-lg p-10 hover:border-taj-gold transition-all cursor-pointer group h-full">
              <div className="flex flex-col items-center text-center h-full justify-between">
                <div className="w-24 h-24 rounded-full bg-taj-gold/10 flex items-center justify-center mb-6 group-hover:bg-taj-gold/20 transition-all">
                  <BarChart3 className="w-12 h-12 text-taj-gold" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="text-3xl font-light text-primary mb-4">Operator Dashboard</h3>
                  <p className="text-secondary mb-6 leading-relaxed">
                    View and manage all guest requests, enquiries, and complaints
                  </p>
                  <div className="text-taj-gold font-medium text-sm">
                    Staff Access
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center">
          <div className="flex flex-wrap justify-center gap-6 text-secondary text-sm">
            <span>Powered by AI</span>
            <span>·</span>
            <span>Available 24/7</span>
            <span>·</span>
            <span>Multilingual Support</span>
          </div>
        </div>
      </div>
    </div>
  )
}
