// TypeScript types based on ACTUAL agent test responses

export type Language = 'english' | 'hindi' | 'tamil'

export type RequestType = 'enquiry' | 'service' | 'complaint'

export type RequestStatus = 'pending' | 'in-progress' | 'resolved' | 'escalated'

// First Responder Agent Response
export interface FirstResponderResult {
  conversation_step: number
  enquiry_data: {
    check_in_date: string | null
    check_out_date: string | null
    num_adults: number | null
    num_children: number | null
    occasion: string | null
    guest_name: string | null
    phone_number: string | null
    language_preference: Language
  }
  next_prompt: string
}

// Room Enquiry Agent Response
export interface RoomEnquiryResult {
  conversation_step: number
  enquiry_data: {
    check_in_date: string | null
    check_out_date: string | null
    num_adults: number | null
    num_children: number | null
    occasion: string | null
    guest_name: string | null
    phone_number: string | null
    language_preference: Language
  }
  next_prompt: string
  lead_id: string | null
}

// Service Request Agent Response
export interface ServiceRequestResult {
  conversation_step: number
  service_data: {
    room_number: string | null
    service_type: string | null
    items: string[]
    special_instructions: string | null
    requested_time: string | null
    language_preference: Language
  }
  next_prompt: string
  ticket_id: string | null
  estimated_time: string | null
}

// Complaint Agent Response
export interface ComplaintResult {
  conversation_step: number
  complaint_data: {
    room_number: string | null
    complaint_description: string | null
    urgency_level: string | null
    category: string | null
    incident_time: string | null
    language_preference: Language
  }
  next_prompt: string
  complaint_id: string | null
  escalation_timeframe: string | null
}

// Unified conversation message
export interface ConversationMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
}

// Dashboard request card data
export interface DashboardRequest {
  id: string
  type: RequestType
  priority: 'low' | 'medium' | 'high' | 'urgent'
  room_number: string
  guest_name: string
  summary: string
  language: Language
  status: RequestStatus
  timestamp: Date
  details: string
  transcript: ConversationMessage[]
}
