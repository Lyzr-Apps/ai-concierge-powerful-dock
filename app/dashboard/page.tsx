'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  RefreshCw,
  Filter,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageSquare,
  X
} from 'lucide-react'
import type { DashboardRequest, Language, RequestType, RequestStatus } from '@/types'

// Mock data for dashboard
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
      return <AlertCircle className="w-4 h-4 text-red-500" strokeWidth={1.5} />
    case 'high':
      return <AlertTriangle className="w-4 h-4 text-orange-500" strokeWidth={1.5} />
    case 'medium':
      return <Clock className="w-4 h-4 text-yellow-600" strokeWidth={1.5} />
    case 'low':
      return <CheckCircle className="w-4 h-4 text-green-500" strokeWidth={1.5} />
    default:
      return <Clock className="w-4 h-4 text-gray-500" strokeWidth={1.5} />
  }
}

// Language badge component
function LanguageBadge({ language }: { language: Language }) {
  const label = language === 'hindi' ? 'HI' : language === 'tamil' ? 'TA' : 'EN'
  return (
    <span className="px-2 py-1 bg-taj-gold/10 text-taj-gold rounded text-xs font-medium">
      {label}
    </span>
  )
}

// Status badge component
function StatusBadge({ status }: { status: RequestStatus }) {
  const colors = {
    pending: 'bg-yellow-500/10 text-yellow-600 border border-yellow-500/30',
    'in-progress': 'bg-blue-500/10 text-blue-600 border border-blue-500/30',
    resolved: 'bg-green-500/10 text-green-600 border border-green-500/30',
    escalated: 'bg-red-500/10 text-red-600 border border-red-500/30'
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
        return 'border-red-500/40 bg-red-500/5'
      case 'service':
        return 'border-blue-500/40 bg-blue-500/5'
      case 'enquiry':
        return 'border-green-500/40 bg-green-500/5'
      default:
        return 'border-theme bg-secondary'
    }
  }

  return (
    <div
      onClick={onClick}
      className={`p-5 rounded-lg border ${getTypeColor(request.type)} cursor-pointer hover:shadow-md transition-all`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <PriorityIcon priority={request.priority} />
          <span className="font-medium text-primary capitalize text-sm">{request.type}</span>
        </div>
        <LanguageBadge language={request.language} />
      </div>

      <div className="mb-3">
        <div className="text-secondary text-sm mb-1">
          Room {request.room_number} · {request.guest_name}
        </div>
        <div className="text-primary font-medium">{request.summary}</div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-secondary text-xs">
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
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="bg-primary rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden border border-theme shadow-2xl">
        {/* Header */}
        <div className="bg-secondary px-6 py-4 border-b border-light flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-light text-primary mb-1">Request Details</h2>
            <p className="text-secondary text-sm">ID: {request.id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-taj-gold/10 rounded-lg transition-colors"
          >
            <X className="text-primary w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-secondary text-sm mb-1 block">Type</label>
              <div className="text-primary font-medium capitalize">{request.type}</div>
            </div>
            <div>
              <label className="text-secondary text-sm mb-1 block">Priority</label>
              <div className="flex items-center space-x-2">
                <PriorityIcon priority={request.priority} />
                <span className="text-primary font-medium capitalize">{request.priority}</span>
              </div>
            </div>
            <div>
              <label className="text-secondary text-sm mb-1 block">Room Number</label>
              <div className="text-primary font-medium">{request.room_number}</div>
            </div>
            <div>
              <label className="text-secondary text-sm mb-1 block">Guest Name</label>
              <div className="text-primary font-medium">{request.guest_name}</div>
            </div>
            <div>
              <label className="text-secondary text-sm mb-1 block">Language</label>
              <div className="mt-1">
                <LanguageBadge language={request.language} />
              </div>
            </div>
            <div>
              <label className="text-secondary text-sm mb-1 block">Timestamp</label>
              <div className="text-primary font-medium text-sm">{request.timestamp.toLocaleString()}</div>
            </div>
          </div>

          {/* Details */}
          <div className="mb-6">
            <label className="text-secondary text-sm mb-2 block">Details</label>
            <div className="p-4 bg-secondary border border-light rounded-lg text-primary leading-relaxed">
              {request.details}
            </div>
          </div>

          {/* Transcript */}
          {request.transcript.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <label className="text-secondary text-sm flex items-center">
                  <MessageSquare className="mr-2 w-4 h-4" strokeWidth={1.5} />
                  Conversation Transcript
                </label>
                <button
                  onClick={() => setShowOriginal(!showOriginal)}
                  className="text-taj-gold text-sm hover:underline"
                >
                  {showOriginal ? 'Show Translation' : 'Show Original'}
                </button>
              </div>
              <div className="space-y-3 p-4 bg-secondary border border-light rounded-lg max-h-60 overflow-y-auto">
                {request.transcript.map(msg => (
                  <div key={msg.id} className={`${msg.role === 'agent' ? 'text-left' : 'text-right'}`}>
                    <div
                      className={`inline-block max-w-[80%] p-3 rounded-lg ${
                        msg.role === 'agent'
                          ? 'bg-primary border border-light text-primary'
                          : 'bg-taj-gold text-white'
                      }`}
                    >
                      <div className="text-xs opacity-60 mb-1 font-medium">
                        {msg.role === 'agent' ? 'Concierge' : 'Guest'}
                      </div>
                      {msg.content}
                      <div className="text-xs opacity-50 mt-1">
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
            <label className="text-secondary text-sm block mb-2">Update Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as RequestStatus)}
              className="w-full bg-secondary border border-theme rounded-lg px-4 py-3 text-primary focus:outline-none focus:border-taj-gold transition-colors"
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="escalated">Escalated</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-3">
            <button className="py-3 bg-green-600 hover:bg-green-700 rounded-lg text-white font-medium transition-colors text-sm">
              Mark Resolved
            </button>
            <button className="py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors text-sm">
              Assign to Staff
            </button>
            <button className="py-3 bg-secondary border border-theme hover:bg-taj-gold/10 rounded-lg text-primary font-medium transition-colors text-sm">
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
            <p className="text-secondary text-xs">Operator Dashboard</p>
          </div>
          <button className="flex items-center text-taj-gold hover:text-taj-gold/80 transition-colors text-sm">
            <RefreshCw className="mr-2 w-4 h-4" strokeWidth={1.5} />
            Refresh
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="mb-6 flex items-center space-x-2 overflow-x-auto border-b border-light pb-3">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors whitespace-nowrap text-sm ${
              activeTab === 'all'
                ? 'bg-taj-gold text-white'
                : 'bg-secondary border border-theme text-primary hover:border-taj-gold/50'
            }`}
          >
            All ({MOCK_REQUESTS.length})
          </button>
          <button
            onClick={() => setActiveTab('enquiry')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors whitespace-nowrap text-sm ${
              activeTab === 'enquiry'
                ? 'bg-taj-gold text-white'
                : 'bg-secondary border border-theme text-primary hover:border-taj-gold/50'
            }`}
          >
            Enquiries ({counts.enquiry})
          </button>
          <button
            onClick={() => setActiveTab('service')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors whitespace-nowrap text-sm ${
              activeTab === 'service'
                ? 'bg-taj-gold text-white'
                : 'bg-secondary border border-theme text-primary hover:border-taj-gold/50'
            }`}
          >
            Requests ({counts.service})
          </button>
          <button
            onClick={() => setActiveTab('complaint')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors whitespace-nowrap text-sm ${
              activeTab === 'complaint'
                ? 'bg-taj-gold text-white'
                : 'bg-secondary border border-theme text-primary hover:border-taj-gold/50'
            }`}
          >
            Complaints ({counts.complaint})
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6 bg-secondary border border-theme rounded-lg p-5">
          <div className="flex items-center space-x-4">
            <Filter className="text-taj-gold w-4 h-4" strokeWidth={1.5} />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-secondary text-xs mb-2 block font-medium">Language</label>
                <select
                  value={filterLanguage}
                  onChange={(e) => setFilterLanguage(e.target.value as any)}
                  className="w-full bg-primary border border-theme rounded-lg px-3 py-2 text-primary text-sm focus:outline-none focus:border-taj-gold transition-colors"
                >
                  <option value="all">All Languages</option>
                  <option value="english">English</option>
                  <option value="hindi">हिंदी (Hindi)</option>
                  <option value="tamil">தமிழ் (Tamil)</option>
                </select>
              </div>
              <div>
                <label className="text-secondary text-xs mb-2 block font-medium">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="w-full bg-primary border border-theme rounded-lg px-3 py-2 text-primary text-sm focus:outline-none focus:border-taj-gold transition-colors"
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
                  className="w-full py-2 bg-primary border border-theme hover:bg-taj-gold/10 rounded-lg text-primary transition-colors text-sm font-medium"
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
          <div className="text-center py-20">
            <p className="text-secondary text-lg">No requests found matching your filters</p>
            <button
              onClick={() => {
                setFilterLanguage('all')
                setFilterStatus('all')
                setActiveTab('all')
              }}
              className="mt-4 px-6 py-2 bg-taj-gold hover:bg-taj-gold/90 rounded-lg text-white transition-colors text-sm"
            >
              Reset All Filters
            </button>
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
