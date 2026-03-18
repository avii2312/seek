'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Send, Search, MoreVertical, Phone, Video, ArrowLeft, Calendar, Clock, X, Plus, Monitor } from 'lucide-react'
import { formatDistanceToNow, format, addDays, setHours, setMinutes } from 'date-fns'
import * as api from '@/lib/api'
import { useAuth } from '@/lib/auth-context'
import { useSocket } from '@/hooks/use-socket'

interface Conversation {
  id: string
  participants: any[]
  messages: any[]
  updatedAt: string
  partner?: {
    id: string
    name: string
    avatar: string | null
  }
  lastMessage?: string
  lastMessageAt?: string
  unreadCount?: number
}

interface Session {
  id: string
  skillTaught: string
  skillLearned: string
  date: string
  duration: number
  status: string
  meetLink?: string
  partner?: {
    id: string
    name: string
    avatar: string | null
  }
}

const TEMPLATE_MESSAGES = [
  "Hi! I'd like to learn {skill} from you.",
  "Are you available for a session on {date}?",
  "I can teach you {skill} if you're interested!",
  "Thanks for the great session today!",
  "Looking forward to our next session!",
  "What time works best for you?",
  "I'd love to swap skills with you!",
  "Let's schedule a practice session."
]

const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
]

export default function ChatPage() {
  const { user } = useAuth()
  const { joinRoom, leaveRoom, sendMessage: socketSendMessage, onNewMessage, startTyping, stopTyping, markRead, onUserTyping, onUserStoppedTyping } = useSocket()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [typingPartner, setTypingPartner] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [showSessionModal, setShowSessionModal] = useState(false)
  const [sessions, setSessions] = useState<any[]>([])
  const [selectedSkill, setSelectedSkill] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [duration, setDuration] = useState(60)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const prevConversationRef = useRef<string | null>(null)

  useEffect(() => {
    if (user) {
      loadConversations()
      loadSessions()
    }
  }, [user])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Socket.io: listen for new messages
  useEffect(() => {
    const cleanup = onNewMessage((message: any) => {
      if (selectedConversation && message.conversationId === selectedConversation.id) {
        setMessages(prev => {
          if (prev.some(m => m.id === message.id)) return prev
          return [...prev, message]
        })
      }

      setConversations(prev => prev.map(c =>
        c.id === message.conversationId
          ? {
              ...c,
              lastMessage: message.content,
              lastMessageAt: message.createdAt,
              unreadCount: c.id === selectedConversation?.id ? 0 : (c.unreadCount || 0) + 1
            }
          : c
      ))
    })
    return cleanup
  }, [onNewMessage, selectedConversation])

  // Socket.io: typing indicators
  useEffect(() => {
    const cleanupTyping = onUserTyping((data) => {
      if (data.conversationId === selectedConversation?.id && data.userId !== user?.id) {
        setTypingPartner(true)
      }
    })
    const cleanupStoppedTyping = onUserStoppedTyping((data) => {
      if (data.conversationId === selectedConversation?.id) {
        setTypingPartner(false)
      }
    })
    return () => { cleanupTyping(); cleanupStoppedTyping() }
  }, [onUserTyping, onUserStoppedTyping, selectedConversation, user?.id])

  // Join/leave Socket.io rooms when conversation changes
  useEffect(() => {
    if (prevConversationRef.current) {
      leaveRoom(prevConversationRef.current)
    }
    if (selectedConversation) {
      joinRoom(selectedConversation.id)
      markRead(selectedConversation.id)
    }
    prevConversationRef.current = selectedConversation?.id || null
    setTypingPartner(false)
  }, [selectedConversation, joinRoom, leaveRoom, markRead])

  const loadConversations = async () => {
    try {
      const data = await api.getConversations()
      const convos = Array.isArray(data) ? data : data.conversations || []

      const transformed = convos.map((c: any) => {
        const partner = c.otherUser || c.participants?.find((p: any) => p.userId !== user?.id)?.user || null
        const lastMsg = c.messages?.[0]
        return {
          ...c,
          partner: partner ? {
            id: partner.id,
            name: partner.name || 'Unknown',
            avatar: partner.avatar
          } : { id: '', name: 'Unknown', avatar: null },
          lastMessage: lastMsg?.content || 'No messages yet',
          lastMessageAt: lastMsg?.createdAt || c.updatedAt,
          unreadCount: c.unreadCount || 0
        }
      })

      setConversations(transformed)
    } catch (error) {
      console.error('Error loading conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadMessages = async (conversationId: string) => {
    try {
      const data = await api.getMessages(conversationId)
      const msgs = Array.isArray(data) ? data : data.messages || []
      setMessages(msgs.reverse())
    } catch (error) {
      console.error('Error loading messages:', error)
    }
  }

  const loadSessions = async () => {
    try {
      const data = await api.getSessions()
      setSessions(data)
    } catch (error) {
      console.error('Error loading sessions:', error)
    }
  }

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation)
    loadMessages(conversation.id)
    setShowTemplates(false)
    setConversations(prev => prev.map(c =>
      c.id === conversation.id ? { ...c, unreadCount: 0 } : c
    ))
  }

  const handleTyping = useCallback(() => {
    if (!selectedConversation) return
    startTyping(selectedConversation.id)

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => {
      if (selectedConversation) stopTyping(selectedConversation.id)
    }, 2000)
  }, [selectedConversation, startTyping, stopTyping])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || sendingMessage || !user) return

    const content = newMessage.trim()
    setNewMessage('')
    setSendingMessage(true)
    stopTyping(selectedConversation.id)

    const optimisticMsg = {
      id: `temp-${Date.now()}`,
      content,
      senderId: user.id,
      conversationId: selectedConversation.id,
      createdAt: new Date().toISOString()
    }
    setMessages(prev => [...prev, optimisticMsg])

    try {
      socketSendMessage({
        conversationId: selectedConversation.id,
        content,
        senderId: user.id
      })

      const sent = await api.sendMessage(selectedConversation.id, content)
      setMessages(prev => prev.map(m => m.id === optimisticMsg.id ? sent : m))

      setConversations(prev => prev.map(c =>
        c.id === selectedConversation.id
          ? { ...c, lastMessage: content, lastMessageAt: new Date().toISOString() }
          : c
      ))
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id))
      setNewMessage(content)
    } finally {
      setSendingMessage(false)
    }
  }

  const handleTemplateSelect = (template: string) => {
    const filledTemplate = template
      .replace('{skill}', selectedSkill || 'your skill')
      .replace('{date}', selectedDate || 'next week')
    setNewMessage(filledTemplate)
    setShowTemplates(false)
  }

  const handleScheduleSession = async () => {
    if (!selectedConversation || !selectedSkill || !selectedDate || !selectedTime || !user) return

    try {
      const [hours, minutes] = selectedTime.split(':').map(Number)
      const sessionDate = setMinutes(setHours(new Date(selectedDate), hours), minutes)
      
      await api.createSession({
        skillTaught: selectedSkill,
        skillLearned: selectedConversation.partner?.name || 'collaboration',
        date: sessionDate.toISOString(),
        duration,
        teacherId: user.id,
        learnerId: selectedConversation.partner?.id || ''
      })

      setShowSessionModal(false)
      setSelectedSkill('')
      setSelectedDate('')
      setSelectedTime('')
      loadSessions()
    } catch (error) {
      console.error('Error scheduling session:', error)
    }
  }

  const handleCancelSession = async (sessionId: string) => {
    try {
      await api.updateSession(sessionId, { status: 'cancelled' })
      loadSessions()
    } catch (error) {
      console.error('Error cancelling session:', error)
    }
  }

  const generateMeetLink = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
    let result = 'https://meet.google.com/'
    for (let i = 0; i < 3; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
      result += '-'
      for (let j = 0; j < 4; j++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      if (i < 2) result += '-'
    }
    return result
  }

  const filteredConversations = conversations.filter(c =>
    c.partner?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const upcomingSessions = sessions.filter(s => 
    s.status === 'scheduled' && new Date(s.date) > new Date()
  )

  const availableDates = Array.from({ length: 14 }, (_, i) => {
    const date = addDays(new Date(), i)
    return format(date, 'yyyy-MM-dd')
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#FF2E97] border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-[#1a1a2e] mb-2">Messages</h1>
        <p className="text-[#666]">Chat with your skill swap matches!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversations List */}
        <div className={`lg:col-span-1 ${selectedConversation ? 'hidden lg:block' : ''}`}>
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#666]" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97]"
            />
          </div>

          {/* Schedule Session Button */}
          <button
            onClick={() => selectedConversation && setShowSessionModal(true)}
            disabled={!selectedConversation}
            className="w-full mb-4 flex items-center justify-center gap-2 bg-[#00D4FF] text-white py-3 rounded-xl font-bold hover:bg-[#00B8E6] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Calendar className="w-5 h-5" />
            Schedule Session
          </button>

          {/* Upcoming Sessions Preview */}
          {upcomingSessions.length > 0 && (
            <div className="mb-4 bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-4">
              <h3 className="font-bold text-[#1a1a2e] mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Upcoming Sessions
              </h3>
              {upcomingSessions.slice(0, 2).map(session => (
                <div key={session.id} className="text-sm p-2 bg-[#F0F0F0] rounded-lg mb-2">
                  <p className="font-medium">{session.skillTaught}</p>
                  <p className="text-[#666]">{format(new Date(session.date), 'MMM d, h:mm a')}</p>
                  {session.meetLink && (
                    <a href={session.meetLink} target="_blank" rel="noopener noreferrer" className="text-[#79b8ff] text-xs hover:underline flex items-center gap-1">
                      <Monitor className="w-3 h-3" />
                      Join Video Call →
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Conversations */}
          <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] overflow-hidden">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-[#666]">No conversations yet</p>
                <p className="text-sm text-[#999] mt-1">Match with someone and start chatting!</p>
              </div>
            ) : (
              filteredConversations.map((conversation) => (
                <button
                  key={conversation.id}
                  onClick={() => handleSelectConversation(conversation)}
                  className={`w-full p-4 flex items-start gap-3 border-b border-[#eee] hover:bg-[#FFF8F0] transition-colors text-left ${
                    selectedConversation?.id === conversation.id ? 'bg-[#FFF8F0]' : ''
                  }`}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-[#FF2E97] via-[#C8A2FF] to-[#00D4FF] rounded-full flex items-center justify-center text-white font-bold overflow-hidden">
                    {conversation.partner?.avatar?.startsWith('http') ? (
                      <img src={conversation.partner.avatar} alt={conversation.partner.name} className="w-full h-full object-cover" />
                    ) : (
                      conversation.partner?.name?.charAt(0) || '?'
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-[#1a1a2e] truncate">{conversation.partner?.name}</h3>
                      {conversation.lastMessageAt && (
                        <span className="text-xs text-[#666]">
                          {conversation.lastMessageAt ? formatDistanceToNow(new Date(conversation.lastMessageAt), { addSuffix: true }) : 'just now'}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#666] truncate">{conversation.lastMessage}</p>
                  </div>
                  {conversation.unreadCount && conversation.unreadCount > 0 && (
                    <div className="w-5 h-5 bg-[#FF2E97] rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {conversation.unreadCount}
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`lg:col-span-2 ${!selectedConversation ? 'hidden lg:block' : ''}`}>
          {selectedConversation ? (
            <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] overflow-hidden h-[600px] flex flex-col">
              {/* Chat Header */}
              <div className="p-4 border-b-3 border-[#1a1a2e] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedConversation(null)}
                    className="lg:hidden p-1 rounded-lg hover:bg-[#FFF0F5]"
                  >
                    <ArrowLeft className="w-5 h-5 text-[#1a1a2e]" />
                  </button>
                  <div className="w-10 h-10 bg-gradient-to-br from-[#FF2E97] via-[#C8A2FF] to-[#00D4FF] rounded-full flex items-center justify-center text-white font-bold overflow-hidden">
                    {selectedConversation.partner?.avatar?.startsWith('http') ? (
                      <img src={selectedConversation.partner.avatar} alt={selectedConversation.partner.name} className="w-full h-full object-cover" />
                    ) : (
                      selectedConversation.partner?.name?.charAt(0) || '?'
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a1a2e]">{selectedConversation.partner?.name}</h3>
                    {typingPartner && (
                      <p className="text-xs text-[#FF2E97]">typing...</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setShowSessionModal(true)}
                    className="p-2 rounded-xl hover:bg-[#FFF0F5]" 
                    title="Schedule Session"
                  >
                    <Calendar className="w-5 h-5 text-[#1a1a2e]" />
                  </button>
                  <button className="p-2 rounded-xl hover:bg-[#FFF0F5]">
                    <Phone className="w-5 h-5 text-[#1a1a2e]" />
                  </button>
                  <button className="p-2 rounded-xl hover:bg-[#FFF0F5]">
                    <Video className="w-5 h-5 text-[#1a1a2e]" />
                  </button>
                  <button className="p-2 rounded-xl hover:bg-[#FFF0F5]">
                    <MoreVertical className="w-5 h-5 text-[#1a1a2e]" />
                  </button>
                </div>
              </div>

              {/* Template Messages */}
              {showTemplates && (
                <div className="p-4 bg-[#FFF8F0] border-b-3 border-[#1a1a2e]">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-[#1a1a2e]">Quick Messages</h4>
                    <button onClick={() => setShowTemplates(false)} className="p-1 hover:bg-[#FFE4D6] rounded">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                    {TEMPLATE_MESSAGES.map((template, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleTemplateSelect(template)}
                        className="text-left px-3 py-2 bg-white rounded-lg border-2 border-[#1a1a2e] hover:bg-[#FFE4D6] transition-colors text-sm"
                      >
                        {template.replace('{skill}', selectedSkill || '...').replace('{date}', '...')}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <p className="text-[#666] mb-4">No messages yet. Say hi!</p>
                      <button
                        onClick={() => setShowTemplates(true)}
                        className="text-[#FF2E97] font-medium hover:underline"
                      >
                        Use a quick message template →
                      </button>
                    </div>
                  </div>
                ) : (
                  messages.map((message, idx) => (
                    <div
                      key={message.id || `temp-${idx}`}
                      className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                          message.senderId === user?.id
                            ? 'bg-[#FF2E97] text-white rounded-br-md'
                            : 'bg-[#F0F0F0] text-[#1a1a2e] rounded-bl-md'
                        }`}
                      >
                        {message.messageType === 'meet_link' ? (
                          <div>
                            <p className="font-bold mb-1">🎥 Video Call Scheduled</p>
                            <a href={message.content} target="_blank" rel="noopener noreferrer" className="underline flex items-center gap-1">
                              <Monitor className="w-4 h-4" />
                              Join Video Call
                            </a>
                          </div>
                        ) : (
                          <p>{message.content}</p>
                        )}
                        <p className={`text-xs mt-1 ${message.senderId === user?.id ? 'text-white/70' : 'text-[#999]'}`}>
                          {message.createdAt ? formatDistanceToNow(new Date(message.createdAt), { addSuffix: true }) : 'just now'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t-3 border-[#1a1a2e]">
                <div className="flex items-center gap-2 mb-2">
                  <button
                    onClick={() => setShowTemplates(!showTemplates)}
                    className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      showTemplates ? 'bg-[#FF2E97] text-white' : 'bg-[#F0F0F0] text-[#666] hover:bg-[#FFE4D6]'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    Templates
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value)
                      handleTyping()
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                    className="flex-1 px-4 py-3 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97]"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={sendingMessage || !newMessage.trim()}
                    className="p-3 bg-[#FF2E97] text-white rounded-xl hover:bg-[#E61E87] transition-colors disabled:opacity-50"
                  >
                    <Send className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] h-[600px] flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#F0F0F0] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">💬</span>
                </div>
                <h3 className="text-xl font-bold text-[#1a1a2e] mb-2">Select a Conversation</h3>
                <p className="text-[#666]">Choose a conversation from the list to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Session Modal */}
      {showSessionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[8px_8px_0px_#1a1a2e] w-full max-w-md">
            <div className="p-6 border-b-3 border-[#1a1a2e]">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-[#1a1a2e]">Schedule Session</h2>
                <button onClick={() => setShowSessionModal(false)} className="p-1 hover:bg-[#F0F0F0] rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Skill Selection */}
              <div>
                <label className="block font-bold text-[#1a1a2e] mb-2">What will you teach?</label>
                <input
                  type="text"
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  placeholder="e.g., JavaScript, Guitar, Spanish"
                  className="w-full px-4 py-3 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97]"
                />
              </div>

              {/* Date Selection */}
              <div>
                <label className="block font-bold text-[#1a1a2e] mb-2">Select Date</label>
                <div className="grid grid-cols-4 gap-2">
                  {availableDates.slice(0, 8).map(date => (
                    <button
                      key={date}
                      onClick={() => setSelectedDate(date)}
                      className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedDate === date
                          ? 'bg-[#FF2E97] text-white'
                          : 'bg-[#F0F0F0] text-[#1a1a2e] hover:bg-[#FFE4D6]'
                      }`}
                    >
                      {format(new Date(date), 'EEE\nMMM d')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Selection */}
              <div>
                <label className="block font-bold text-[#1a1a2e] mb-2">Select Time</label>
                <div className="grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map(time => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedTime === time
                          ? 'bg-[#FF2E97] text-white'
                          : 'bg-[#F0F0F0] text-[#1a1a2e] hover:bg-[#FFE4D6]'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration Selection */}
              <div>
                <label className="block font-bold text-[#1a1a2e] mb-2">Duration: {duration} minutes</label>
                <input
                  type="range"
                  min="30"
                  max="120"
                  step="15"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-full accent-[#FF2E97]"
                />
              </div>

              {/* Jitsi Meet Info */}
              <div className="bg-[#24292e] p-3 rounded-xl text-sm">
                <p className="font-bold text-white mb-1">🎥 Jitsi Meet Video Calls</p>
                <p className="text-gray-400">A free video call link will be generated. Both you and your partner can join from any browser - no app needed!</p>
              </div>
            </div>

            <div className="p-6 border-t-3 border-[#1a1a2e]">
              <button
                onClick={handleScheduleSession}
                disabled={!selectedSkill || !selectedDate || !selectedTime}
                className="w-full py-3 bg-[#FF2E97] text-white rounded-xl font-bold hover:bg-[#E61E87] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                Schedule Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
