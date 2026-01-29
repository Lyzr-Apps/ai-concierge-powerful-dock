'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Phone, PhoneOff, Mic, MicOff, Send, ArrowLeft, Loader2 } from 'lucide-react'
import { callAIAgent } from '@/lib/aiAgent'
import type { Language, ConversationMessage } from '@/types'

// Agent IDs from workflow.json
const FIRST_RESPONDER_AGENT_ID = '697b0896c03792e039e5b888'
const ROOM_ENQUIRY_AGENT_ID = '697b0835814f1038c0986d09'
const SERVICE_REQUEST_AGENT_ID = '697b084fbc6eb6293f550f2a'
const COMPLAINT_AGENT_ID = '697b086b814f1038c0986d2b'

type CallStatus = 'idle' | 'selecting-language' | 'connected'

// Language selection component
function LanguageCard({
  language,
  nativeName,
  selected,
  onClick
}: {
  language: Language
  nativeName: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`p-8 rounded-lg border transition-all ${
        selected
          ? 'border-taj-gold bg-taj-gold/10'
          : 'border-theme bg-secondary hover:border-taj-gold/50'
      }`}
    >
      <div className="text-3xl mb-3">{language === 'hindi' ? '🇮🇳' : language === 'tamil' ? '🇮🇳' : '🇬🇧'}</div>
      <div className="text-primary font-medium text-lg mb-1">{nativeName}</div>
      <div className="text-secondary text-sm capitalize">{language}</div>
    </button>
  )
}

// Message bubble component
function MessageBubble({ message }: { message: ConversationMessage }) {
  const isAgent = message.role === 'agent'

  return (
    <div className={`flex ${isAgent ? 'justify-start' : 'justify-end'} mb-6`}>
      <div
        className={`max-w-[75%] rounded-lg px-5 py-4 ${
          isAgent
            ? 'bg-secondary border border-light text-primary'
            : 'bg-taj-gold text-white'
        }`}
      >
        <div className="text-xs mb-2 opacity-60 font-medium">
          {isAgent ? 'Taj Concierge' : 'You'}
        </div>
        <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>
        <div className="text-xs opacity-50 mt-2">
          {message.timestamp.toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}

export default function CallPage() {
  const [callStatus, setCallStatus] = useState<CallStatus>('idle')
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('english')
  const [isMuted, setIsMuted] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [messages, setMessages] = useState<ConversationMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}`)
  const [currentAgentId, setCurrentAgentId] = useState(FIRST_RESPONDER_AGENT_ID)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const callStartTimeRef = useRef<number | null>(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Call duration timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (callStatus === 'connected' && callStartTimeRef.current) {
      interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - callStartTimeRef.current!) / 1000)
        setCallDuration(elapsed)
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [callStatus])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleLanguageSelect = (language: Language) => {
    setSelectedLanguage(language)
  }

  const startCall = () => {
    setCallStatus('connected')
    callStartTimeRef.current = Date.now()

    // Initial greeting
    const greeting = {
      english: 'Welcome to Taj Hotels. I am your digital concierge. How may I assist you today?',
      hindi: 'ताज होटल्स में आपका स्वागत है। मैं आपका डिजिटल कंसीयज हूं। मैं आज आपकी कैसे मदद कर सकता हूं?',
      tamil: 'தாஜ் ஹோட்டல்களுக்கு வரவேற்கிறோம். நான் உங்கள் டிஜிட்டல் கன்சியர்ஜ். இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?'
    }

    setMessages([{
      id: '1',
      role: 'agent',
      content: greeting[selectedLanguage],
      timestamp: new Date()
    }])
  }

  const endCall = () => {
    setCallStatus('idle')
    setMessages([])
    setCallDuration(0)
    callStartTimeRef.current = null
    setCurrentAgentId(FIRST_RESPONDER_AGENT_ID)
  }

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage: ConversationMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const result = await callAIAgent(
        userMessage.content,
        currentAgentId,
        { session_id: sessionId }
      )

      if (result.success && result.response.status === 'success') {
        const agentResponse: ConversationMessage = {
          id: `msg_${Date.now()}_agent`,
          role: 'agent',
          content: result.response.result.next_prompt || 'I understand. Let me help you with that.',
          timestamp: new Date()
        }

        setMessages(prev => [...prev, agentResponse])

        // Detect if we need to switch agents based on conversation
        const lowerMessage = userMessage.content.toLowerCase()
        if (lowerMessage.includes('book') || lowerMessage.includes('room') || lowerMessage.includes('reservation')) {
          setCurrentAgentId(ROOM_ENQUIRY_AGENT_ID)
        } else if (lowerMessage.includes('service') || lowerMessage.includes('towel') || lowerMessage.includes('breakfast') || lowerMessage.includes('food')) {
          setCurrentAgentId(SERVICE_REQUEST_AGENT_ID)
        } else if (lowerMessage.includes('complaint') || lowerMessage.includes('problem') || lowerMessage.includes('issue') || lowerMessage.includes('not working')) {
          setCurrentAgentId(COMPLAINT_AGENT_ID)
        }
      } else {
        const errorResponse: ConversationMessage = {
          id: `msg_${Date.now()}_error`,
          role: 'agent',
          content: 'I apologize, but I encountered an issue. Please try again or contact our front desk.',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, errorResponse])
      }
    } catch (error) {
      console.error('Error calling agent:', error)
      const errorResponse: ConversationMessage = {
        id: `msg_${Date.now()}_error`,
        role: 'agent',
        content: 'I apologize for the technical difficulty. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorResponse])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="min-h-screen bg-primary">
      {/* Header */}
      <header className="border-b border-light" style={{ height: 'var(--header-height)' }}>
        <div className="h-full px-6 flex items-center justify-between max-w-7xl mx-auto">
          <Link href="/" className="flex items-center text-secondary hover:text-primary transition-colors">
            <ArrowLeft className="mr-2 w-4 h-4" strokeWidth={1.5} />
            <span className="text-sm">Back to Home</span>
          </Link>
          <div className="text-center">
            <h1 className="text-2xl font-serif text-taj-gold tracking-wide">TAJ</h1>
            <p className="text-secondary text-xs">Digital Concierge</p>
          </div>
          <div className="w-28"></div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto p-6">
        <div className="bg-secondary border border-theme rounded-lg overflow-hidden">
          {/* Call Status Bar */}
          {callStatus === 'connected' && (
            <div className="bg-taj-gold/10 px-6 py-4 border-b border-light flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex items-center">
                  <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse mr-2"></div>
                  <span className="text-primary font-medium text-sm">Connected</span>
                </div>
                <div className="px-3 py-1 bg-taj-gold/20 rounded-full text-taj-gold text-xs font-medium">
                  {selectedLanguage === 'hindi' ? 'हिंदी' : selectedLanguage === 'tamil' ? 'தமிழ்' : 'English'}
                </div>
                <div className="text-secondary text-sm font-mono">{formatDuration(callDuration)}</div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-2 rounded-lg transition-colors ${isMuted ? 'bg-red-500 text-white' : 'bg-secondary border border-theme text-primary hover:bg-taj-gold/10'}`}
                >
                  {isMuted ? <MicOff className="w-4 h-4" strokeWidth={1.5} /> : <Mic className="w-4 h-4" strokeWidth={1.5} />}
                </button>
                <button
                  onClick={endCall}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg text-white flex items-center transition-colors text-sm"
                >
                  <PhoneOff className="mr-2 w-4 h-4" strokeWidth={1.5} />
                  End Call
                </button>
              </div>
            </div>
          )}

          {/* Idle State - Language Selection */}
          {callStatus === 'idle' && (
            <div className="p-10">
              <h2 className="text-3xl text-primary font-light mb-3 text-center">Select Your Language</h2>
              <p className="text-secondary text-center mb-10">Choose your preferred language for the conversation</p>

              <div className="grid grid-cols-3 gap-6 mb-10">
                <LanguageCard
                  language="english"
                  nativeName="English"
                  selected={selectedLanguage === 'english'}
                  onClick={() => handleLanguageSelect('english')}
                />
                <LanguageCard
                  language="hindi"
                  nativeName="हिंदी"
                  selected={selectedLanguage === 'hindi'}
                  onClick={() => handleLanguageSelect('hindi')}
                />
                <LanguageCard
                  language="tamil"
                  nativeName="தமிழ்"
                  selected={selectedLanguage === 'tamil'}
                  onClick={() => handleLanguageSelect('tamil')}
                />
              </div>

              <button
                onClick={startCall}
                className="w-full py-4 bg-taj-gold hover:bg-taj-gold/90 rounded-lg text-white font-medium text-lg flex items-center justify-center transition-colors"
              >
                <Phone className="mr-3 w-5 h-5" strokeWidth={1.5} />
                Start Call
              </button>

              <div className="mt-8 text-center text-secondary text-sm">
                or dial: +91-1800-TAJ-HELP
              </div>

              <div className="mt-12 text-center">
                <p className="text-secondary text-sm mb-4">
                  Our AI concierge can assist you with:
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <span className="px-4 py-2 bg-taj-gold/10 border border-taj-gold/30 rounded-full text-taj-gold text-sm">Room Bookings</span>
                  <span className="px-4 py-2 bg-taj-gold/10 border border-taj-gold/30 rounded-full text-taj-gold text-sm">Service Requests</span>
                  <span className="px-4 py-2 bg-taj-gold/10 border border-taj-gold/30 rounded-full text-taj-gold text-sm">Complaints & Issues</span>
                  <span className="px-4 py-2 bg-taj-gold/10 border border-taj-gold/30 rounded-full text-taj-gold text-sm">General Enquiries</span>
                </div>
              </div>
            </div>
          )}

          {/* Connected State - Chat Interface */}
          {callStatus === 'connected' && (
            <div className="flex flex-col" style={{ height: '600px' }}>
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6">
                {messages.map(message => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                {isLoading && (
                  <div className="flex justify-start mb-6">
                    <div className="bg-secondary border border-light rounded-lg px-5 py-4 text-primary">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="w-4 h-4 animate-spin text-taj-gold" strokeWidth={1.5} />
                        <span className="text-sm text-secondary">Typing...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-light p-4 bg-primary">
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 bg-secondary border border-theme rounded-lg px-4 py-3 text-primary placeholder-secondary focus:outline-none focus:border-taj-gold transition-colors"
                    disabled={isLoading}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={isLoading || !inputMessage.trim()}
                    className="p-3 bg-taj-gold hover:bg-taj-gold/90 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
