'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { FiPhone, FiPhoneOff, FiMic, FiMicOff, FiSend, FiArrowLeft } from 'react-icons/fi'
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
  flag,
  selected,
  onClick
}: {
  language: Language
  nativeName: string
  flag: string
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`p-6 rounded-lg border-2 transition-all ${
        selected
          ? 'border-[#C9A227] bg-[#C9A227]/20'
          : 'border-[#f5f5dc]/30 bg-white/5 hover:border-[#C9A227]/50'
      }`}
    >
      <div className="text-4xl mb-2">{flag}</div>
      <div className="text-white font-semibold">{nativeName}</div>
      <div className="text-[#f5f5dc]/60 text-sm capitalize">{language}</div>
    </button>
  )
}

// Message bubble component
function MessageBubble({ message }: { message: ConversationMessage }) {
  const isAgent = message.role === 'agent'

  return (
    <div className={`flex ${isAgent ? 'justify-start' : 'justify-end'} mb-4`}>
      <div
        className={`max-w-[75%] rounded-lg px-4 py-3 ${
          isAgent
            ? 'bg-white/10 text-white'
            : 'bg-[#C9A227] text-[#722F37]'
        }`}
      >
        <div className="text-sm mb-1 opacity-70">
          {isAgent ? 'Taj Concierge' : 'You'}
        </div>
        <div className="whitespace-pre-wrap">{message.content}</div>
        <div className="text-xs opacity-60 mt-1">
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
        // In a real implementation, the first responder would indicate which agent to use
        // For now, we'll use simple keyword detection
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
    <div className="min-h-screen bg-gradient-to-br from-[#722F37] to-[#4a1f26] p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="flex items-center text-[#f5f5dc] hover:text-white transition-colors">
            <FiArrowLeft className="mr-2" />
            Back to Home
          </Link>
          <div className="text-center">
            <h1 className="text-3xl font-serif text-[#C9A227]">TAJ</h1>
            <p className="text-[#f5f5dc] text-sm">Digital Concierge</p>
          </div>
          <div className="w-24"></div>
        </div>

        {/* Main Content */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg border border-[#C9A227]/30 overflow-hidden">
          {/* Call Status Bar */}
          {callStatus === 'connected' && (
            <div className="bg-[#C9A227]/20 px-6 py-3 border-b border-[#C9A227]/30 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse mr-2"></div>
                  <span className="text-white font-medium">Connected</span>
                </div>
                <div className="px-3 py-1 bg-[#C9A227]/30 rounded-full text-white text-sm capitalize">
                  {selectedLanguage === 'hindi' ? 'हिंदी' : selectedLanguage === 'tamil' ? 'தமிழ்' : 'English'}
                </div>
                <div className="text-[#f5f5dc]">{formatDuration(callDuration)}</div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-2 rounded-full ${isMuted ? 'bg-red-500' : 'bg-white/10'} hover:bg-white/20 transition-colors`}
                >
                  {isMuted ? <FiMicOff className="text-white" /> : <FiMic className="text-white" />}
                </button>
                <button
                  onClick={endCall}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-full text-white flex items-center transition-colors"
                >
                  <FiPhoneOff className="mr-2" />
                  End Call
                </button>
              </div>
            </div>
          )}

          {/* Idle State - Language Selection */}
          {callStatus === 'idle' && (
            <div className="p-8">
              <h2 className="text-2xl text-white font-semibold mb-2 text-center">Select Your Language</h2>
              <p className="text-[#f5f5dc] text-center mb-8">Choose your preferred language for the conversation</p>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <LanguageCard
                  language="english"
                  nativeName="English"
                  flag="🇬🇧"
                  selected={selectedLanguage === 'english'}
                  onClick={() => handleLanguageSelect('english')}
                />
                <LanguageCard
                  language="hindi"
                  nativeName="हिंदी"
                  flag="🇮🇳"
                  selected={selectedLanguage === 'hindi'}
                  onClick={() => handleLanguageSelect('hindi')}
                />
                <LanguageCard
                  language="tamil"
                  nativeName="தமிழ்"
                  flag="🇮🇳"
                  selected={selectedLanguage === 'tamil'}
                  onClick={() => handleLanguageSelect('tamil')}
                />
              </div>

              <button
                onClick={startCall}
                className="w-full py-4 bg-[#C9A227] hover:bg-[#b89120] rounded-lg text-[#722F37] font-semibold text-lg flex items-center justify-center transition-colors"
              >
                <FiPhone className="mr-2" />
                Start Call
              </button>

              <div className="mt-6 text-center text-[#f5f5dc]/60 text-sm">
                or dial: +91-1800-TAJ-HELP
              </div>
            </div>
          )}

          {/* Connected State - Chat Interface */}
          {callStatus === 'connected' && (
            <div className="flex flex-col h-[600px]">
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map(message => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                {isLoading && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-white/10 rounded-lg px-4 py-3 text-white">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-[#C9A227] rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-[#C9A227] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-[#C9A227] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-[#C9A227]/30 p-4 bg-white/5">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 bg-white/10 border border-[#C9A227]/30 rounded-lg px-4 py-3 text-white placeholder-[#f5f5dc]/50 focus:outline-none focus:border-[#C9A227]"
                    disabled={isLoading}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={isLoading || !inputMessage.trim()}
                    className="p-3 bg-[#C9A227] hover:bg-[#b89120] rounded-lg text-[#722F37] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiSend />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Help Text */}
        {callStatus === 'idle' && (
          <div className="mt-6 text-center">
            <p className="text-[#f5f5dc]/80 text-sm mb-2">
              Our AI concierge can assist you with:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <span className="px-3 py-1 bg-white/10 rounded-full text-[#f5f5dc] text-sm">Room Bookings</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-[#f5f5dc] text-sm">Service Requests</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-[#f5f5dc] text-sm">Complaints & Issues</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-[#f5f5dc] text-sm">General Enquiries</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
