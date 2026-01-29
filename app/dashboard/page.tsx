'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  FiArrowLeft,
  FiRefreshCw,
  FiFilter,
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiMessageSquare,
  FiX
} from 'react-icons/fi'
import type { DashboardRequest, Language, RequestType, RequestStatus } from '@/types'

// Mock data for dashboard (since MongoDB not integrated yet)
const MOCK_REQUESTS: DashboardRequest[] = [
  {
    id: 'REQ001',
    type: 'complaint',
    priority: 'urgent',
    room_number: '412',
    guest_name: 'Mr. Sharma',
    summary: 'Air conditioning not working',
    language: 'english',
    status: 'pending',
    timestamp: new Date(Date.now() - 3600000),
    details: 'Guest reported AC not working in room 412. Temperature is very hot and uncomfortable.',
    transcript: [
      {
        id: '1',
        role: 'user',
        content: 'Room 412 - the air conditioning is not working and it\'s very hot. This is urgent',
        timestamp: new Date(Date.now() - 3600000)
      },
      {
        id: '2',
        role: 'agent',
        content: 'I sincerely apologize for the inconvenience. We will send our maintenance team immediately.',
        timestamp: new Date(Date.now() - 3500000)
      }
    ]
  },
  {
    id: 'REQ002',
    type: 'service',
    priority: 'high',
    room_number: '305',
    guest_name: 'Mrs. Patel',
    summary: 'Breakfast order - 2 masala dosas',
    language: 'hindi',
    status: 'in-progress',
    timestamp: new Date(Date.now() - 1800000),
    details: 'Room service order for breakfast: 2 masala dosas and filter coffee',
    transcript: [
      {
        id: '1',
        role: 'user',
        content: 'Room 305 needs fresh towels and I\'d like to order breakfast - 2 masala dosas and filter coffee',
        timestamp: new Date(Date.now() - 1800000)
      }
    ]
  },
  {
    id: 'REQ003',
    type: 'enquiry',
    priority: 'medium',
    room_number: 'N/A',
    guest_name: 'Ms. Kumar',
    summary: 'Room booking for anniversary',
    language: 'tamil',
    status: 'pending',
    timestamp: new Date(Date.now() - 7200000),
    details: 'Interested in booking deluxe room for 2 nights starting February 15th for anniversary celebration',
    transcript: [
      {
        id: '1',
        role: 'user',
        content: 'I want to book a deluxe room for 2 nights starting February 15th for my anniversary',
        timestamp: new Date(Date.now() - 7200000)
      }
    ]
  },
  {
    id: 'REQ004',
    type: 'service',
    priority: 'low',
    room_number: '207',
    guest_name: 'Mr. Reddy',
    summary: 'Extra pillows requested',
    language: 'english',
    status: 'resolved',
    timestamp: new Date(Date.now() - 10800000),
    details: 'Guest requested 2 extra pillows for room 207',
    transcript: []
  },
  {
    id: 'REQ005',
    type: 'complaint',
    priority: 'high',
    room_number: '501',
    guest_name: 'Dr. Gupta',
    summary: 'Noisy neighbors',
    language: 'english',
    status: 'in-progress',
    timestamp: new Date(Date.now() - 5400000),
    details: 'Guest complained about noise from adjacent room during late night hours',
    transcript: []
  },
  {
    id: 'REQ006',
    type: 'enquiry',
    priority: 'medium',
    room_number: 'N/A',
    guest_name: 'Mr. Singh',
    summary: 'Weekend booking inquiry',
    language: 'hindi',
    status: 'pending',
    timestamp: new Date(Date.now() - 900000),
    details: 'Inquiry about room availability for next weekend',
    transcript: []
  }
]

// Priority icon component
function PriorityIcon({ priority }: { priority: string }) {
  switch (priority) {
    case 'urgent':
      return <FiAlertCircle className="text-red-500" />
    case 'high':
      return <FiAlertTriangle className="text-orange-500" />
    case 'medium':
      return <FiClock className="text-yellow-500" />
    case 'low':
      return <FiCheckCircle className="text-green-500" />
    default:
      return <FiClock className="text-gray-500" />
  }
}

// Language badge component
function LanguageBadge({ language }: { language: Language }) {
  const label = language === 'hindi' ? 'HI' : language === 'tamil' ? 'TA' : 'EN'
  return (
    <span className="px-2 py-1 bg-[#C9A227]/20 text-[#C9A227] rounded text-xs font-medium">
      {label}
    </span>
  )
}

// Status badge component
function StatusBadge({ status }: { status: RequestStatus }) {
  const colors = {
    pending: 'bg-yellow-500/20 text-yellow-600',
    'in-progress': 'bg-blue-500/20 text-blue-600',
    resolved: 'bg-green-500/20 text-green-600',
    escalated: 'bg-red-500/20 text-red-600'
  }

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${colors[status]}`}>
      {status.replace('-', ' ').toUpperCase()}
    </span>
  )
}

// Request card component
function RequestCard({
  request,
  onClick
}: {
  request: DashboardRequest
  onClick: () => void
}) {
  const getTypeColor = (type: RequestType) => {
    switch (type) {
      case 'complaint':
        return 'border-red-500/30 bg-red-500/5'
      case 'service':
        return 'border-blue-500/30 bg-blue-500/5'
      case 'enquiry':
        return 'border-green-500/30 bg-green-500/5'
      default:
        return 'border-gray-500/30 bg-gray-500/5'
    }
  }

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-lg border-2 ${getTypeColor(request.type)} cursor-pointer hover:shadow-lg transition-all`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <PriorityIcon priority={request.priority} />
          <span className="font-semibold text-white capitalize">{request.type}</span>
        </div>
        <LanguageBadge language={request.language} />
      </div>

      <div className="mb-2">
        <div className="text-[#f5f5dc] text-sm">
          Room {request.room_number} • {request.guest_name}
        </div>
        <div className="text-white font-medium mt-1">{request.summary}</div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-[#f5f5dc]/60 text-xs">
          {request.timestamp.toLocaleString()}
        </div>
        <StatusBadge status={request.status} />
      </div>
    </div>
  )
}

// Detail modal component
function DetailModal({
  request,
  onClose
}: {
  request: DashboardRequest
  onClose: () => void
}) {
  const [status, setStatus] = useState(request.status)
  const [showOriginal, setShowOriginal] = useState(true)

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-[#722F37] rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden border-2 border-[#C9A227]/50">
        {/* Header */}
        <div className="bg-[#C9A227]/20 px-6 py-4 border-b border-[#C9A227]/30 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">Request Details</h2>
            <p className="text-[#f5f5dc] text-sm">ID: {request.id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <FiX className="text-white text-xl" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-[#f5f5dc]/60 text-sm">Type</label>
              <div className="text-white font-medium capitalize">{request.type}</div>
            </div>
            <div>
              <label className="text-[#f5f5dc]/60 text-sm">Priority</label>
              <div className="flex items-center space-x-2">
                <PriorityIcon priority={request.priority} />
                <span className="text-white font-medium capitalize">{request.priority}</span>
              </div>
            </div>
            <div>
              <label className="text-[#f5f5dc]/60 text-sm">Room Number</label>
              <div className="text-white font-medium">{request.room_number}</div>
            </div>
            <div>
              <label className="text-[#f5f5dc]/60 text-sm">Guest Name</label>
              <div className="text-white font-medium">{request.guest_name}</div>
            </div>
            <div>
              <label className="text-[#f5f5dc]/60 text-sm">Language</label>
              <div className="mt-1">
                <LanguageBadge language={request.language} />
              </div>
            </div>
            <div>
              <label className="text-[#f5f5dc]/60 text-sm">Timestamp</label>
              <div className="text-white font-medium">{request.timestamp.toLocaleString()}</div>
            </div>
          </div>

          {/* Details */}
          <div className="mb-6">
            <label className="text-[#f5f5dc]/60 text-sm">Details</label>
            <div className="mt-1 p-4 bg-white/5 rounded-lg text-white">
              {request.details}
            </div>
          </div>

          {/* Transcript */}
          {request.transcript.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[#f5f5dc]/60 text-sm flex items-center">
                  <FiMessageSquare className="mr-2" />
                  Conversation Transcript
                </label>
                <button
                  onClick={() => setShowOriginal(!showOriginal)}
                  className="text-[#C9A227] text-sm hover:underline"
                >
                  {showOriginal ? 'Show Translation' : 'Show Original'}
                </button>
              </div>
              <div className="space-y-3 p-4 bg-white/5 rounded-lg max-h-60 overflow-y-auto">
                {request.transcript.map(msg => (
                  <div key={msg.id} className={`${msg.role === 'agent' ? 'text-left' : 'text-right'}`}>
                    <div
                      className={`inline-block max-w-[80%] p-3 rounded-lg ${
                        msg.role === 'agent'
                          ? 'bg-white/10 text-white'
                          : 'bg-[#C9A227] text-[#722F37]'
                      }`}
                    >
                      <div className="text-xs opacity-70 mb-1">
                        {msg.role === 'agent' ? 'Concierge' : 'Guest'}
                      </div>
                      {msg.content}
                      <div className="text-xs opacity-60 mt-1">
                        {msg.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status Update */}
          <div className="mb-6">
            <label className="text-[#f5f5dc]/60 text-sm block mb-2">Update Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as RequestStatus)}
              className="w-full bg-white/10 border border-[#C9A227]/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#C9A227]"
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="escalated">Escalated</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button className="flex-1 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white font-medium transition-colors">
              Mark Resolved
            </button>
            <button className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors">
              Assign to Staff
            </button>
            <button className="flex-1 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-medium transition-colors">
              Add Note
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'all' | RequestType>('all')
  const [filterLanguage, setFilterLanguage] = useState<'all' | Language>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | RequestStatus>('all')
  const [selectedRequest, setSelectedRequest] = useState<DashboardRequest | null>(null)

  // Filter and sort requests
  const filteredRequests = useMemo(() => {
    let filtered = MOCK_REQUESTS

    if (activeTab !== 'all') {
      filtered = filtered.filter(r => r.type === activeTab)
    }

    if (filterLanguage !== 'all') {
      filtered = filtered.filter(r => r.language === filterLanguage)
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(r => r.status === filterStatus)
    }

    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }, [activeTab, filterLanguage, filterStatus])

  // Count by type
  const counts = useMemo(() => {
    return {
      enquiry: MOCK_REQUESTS.filter(r => r.type === 'enquiry').length,
      service: MOCK_REQUESTS.filter(r => r.type === 'service').length,
      complaint: MOCK_REQUESTS.filter(r => r.type === 'complaint').length
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#722F37] to-[#4a1f26] p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="flex items-center text-[#f5f5dc] hover:text-white transition-colors">
            <FiArrowLeft className="mr-2" />
            Back to Home
          </Link>
          <div className="text-center">
            <h1 className="text-3xl font-serif text-[#C9A227]">TAJ</h1>
            <p className="text-[#f5f5dc] text-sm">Operator Dashboard</p>
          </div>
          <button className="flex items-center text-[#C9A227] hover:text-[#b89120] transition-colors">
            <FiRefreshCw className="mr-2" />
            Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex items-center space-x-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-[#C9A227] text-[#722F37]'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            All ({MOCK_REQUESTS.length})
          </button>
          <button
            onClick={() => setActiveTab('enquiry')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
              activeTab === 'enquiry'
                ? 'bg-[#C9A227] text-[#722F37]'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Enquiries ({counts.enquiry})
          </button>
          <button
            onClick={() => setActiveTab('service')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
              activeTab === 'service'
                ? 'bg-[#C9A227] text-[#722F37]'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Requests ({counts.service})
          </button>
          <button
            onClick={() => setActiveTab('complaint')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap ${
              activeTab === 'complaint'
                ? 'bg-[#C9A227] text-[#722F37]'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Complaints ({counts.complaint})
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6 bg-white/10 backdrop-blur-md rounded-lg p-4 border border-[#C9A227]/30">
          <div className="flex items-center space-x-4">
            <FiFilter className="text-[#C9A227]" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[#f5f5dc] text-sm mb-1 block">Language</label>
                <select
                  value={filterLanguage}
                  onChange={(e) => setFilterLanguage(e.target.value as any)}
                  className="w-full bg-white/10 border border-[#C9A227]/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C9A227]"
                >
                  <option value="all">All Languages</option>
                  <option value="english">English</option>
                  <option value="hindi">हिंदी (Hindi)</option>
                  <option value="tamil">தமிழ் (Tamil)</option>
                </select>
              </div>
              <div>
                <label className="text-[#f5f5dc] text-sm mb-1 block">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="w-full bg-white/10 border border-[#C9A227]/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C9A227]"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="escalated">Escalated</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setFilterLanguage('all')
                    setFilterStatus('all')
                  }}
                  className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Request List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRequests.map(request => (
            <RequestCard
              key={request.id}
              request={request}
              onClick={() => setSelectedRequest(request)}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredRequests.length === 0 && (
          <div className="text-center py-12">
            <p className="text-[#f5f5dc] text-lg">No requests found matching your filters</p>
          </div>
        )}

        {/* Detail Modal */}
        {selectedRequest && (
          <DetailModal
            request={selectedRequest}
            onClose={() => setSelectedRequest(null)}
          />
        )}
      </div>
    </div>
  )
}
