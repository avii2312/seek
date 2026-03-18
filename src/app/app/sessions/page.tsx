'use client'

import { useEffect, useState } from 'react'
import { Calendar, Clock, Video, Sparkles, X, Check, ExternalLink, Monitor } from 'lucide-react'
import { format } from 'date-fns'
import * as api from '@/lib/api'
import { useAuth } from '@/lib/auth-context'

interface Session {
  id: string
  skillTaught: string
  skillLearned: string
  date: string
  duration: number
  status: string
  karmaEarned: number
  meetLink?: string | null
  teacher?: {
    id: string
    name: string
    avatar: string | null
  }
  learner?: {
    id: string
    name: string
    avatar: string | null
  }
}

export default function SessionsPage() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all')
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [generatingMeet, setGeneratingMeet] = useState<string | null>(null)

  useEffect(() => {
    if (user) loadSessions()
  }, [user])

  const loadSessions = async () => {
    try {
      const data = await api.getSessions()
      setSessions(data)
    } catch (error) {
      console.error('Error loading sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelSession = async (sessionId: string) => {
    setCancellingId(sessionId)
    try {
      await api.updateSession(sessionId, { status: 'cancelled' })
      loadSessions()
    } catch (error) {
      console.error('Error cancelling session:', error)
    } finally {
      setCancellingId(null)
    }
  }

  const handleGenerateMeet = async (sessionId: string) => {
    setGeneratingMeet(sessionId)
    try {
      await api.updateSession(sessionId, { status: 'scheduled' } as any)
      loadSessions()
    } catch (error) {
      console.error('Error generating meet link:', error)
    } finally {
      setGeneratingMeet(null)
    }
  }

  const handleCompleteSession = async (sessionId: string) => {
    try {
      await api.updateSession(sessionId, { status: 'completed', karmaEarned: 50 })
      loadSessions()
    } catch (error) {
      console.error('Error completing session:', error)
    }
  }

  const filteredSessions = sessions.filter(session => {
    if (filter === 'upcoming') {
      return session.status === 'scheduled' && new Date(session.date) > new Date()
    }
    if (filter === 'completed') {
      return session.status === 'completed'
    }
    if (filter === 'cancelled') {
      return session.status === 'cancelled'
    }
    return true
  })

  const upcomingCount = sessions.filter(s => s.status === 'scheduled' && new Date(s.date) > new Date()).length
  const completedCount = sessions.filter(s => s.status === 'completed').length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#FF2E97] border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-[#1a1a2e] mb-2">Sessions</h1>
        <p className="text-[#666]">Manage your skill swap sessions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-4 text-center">
          <Calendar className="w-8 h-8 mx-auto mb-2 text-[#00D4FF]" />
          <p className="text-2xl font-black text-[#1a1a2e]">{upcomingCount}</p>
          <p className="text-[#666] text-sm">Upcoming</p>
        </div>
        <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-4 text-center">
          <Check className="w-8 h-8 mx-auto mb-2 text-green-500" />
          <p className="text-2xl font-black text-[#1a1a2e]">{completedCount}</p>
          <p className="text-[#666] text-sm">Completed</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex justify-center gap-2 mb-8 flex-wrap">
        {(['all', 'upcoming', 'completed', 'cancelled'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-6 py-2 rounded-xl font-bold border-3 border-[#1a1a2e] transition-all ${
              filter === f
                ? 'bg-[#FF2E97] text-white'
                : 'bg-white text-[#1a1a2e] hover:bg-[#FFF0F5]'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Sessions List */}
      {filteredSessions.length === 0 ? (
        <div className="text-center py-16">
          <Calendar className="w-16 h-16 mx-auto text-[#666] mb-4" />
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">No Sessions Found</h2>
          <p className="text-[#666]">Start matching with people to schedule sessions!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              className={`bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6 ${
                session.status === 'cancelled' ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-black text-xl text-[#1a1a2e]">
                    {session.skillTaught} → {session.skillLearned}
                  </h3>
                  <div className="flex items-center gap-4 text-[#666] mt-2">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{format(new Date(session.date), 'MMM d, yyyy h:mm a')}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{session.duration} min</span>
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full font-bold text-sm ${
                  session.status === 'completed'
                    ? 'bg-green-100 text-green-700'
                    : session.status === 'cancelled'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {session.status}
                </div>
              </div>

              {/* Partner Info */}
              {session.teacher && session.learner && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-[#F8F8F8] rounded-xl">
                  <span className="text-[#666] text-sm">with</span>
                  <div className="w-8 h-8 bg-gradient-to-br from-[#FF2E97] via-[#C8A2FF] to-[#00D4FF] rounded-full flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                    {session.teacher.id === user?.id ? (
                      session.learner.avatar?.startsWith('http') ? (
                        <img src={session.learner.avatar} alt={session.learner.name} className="w-full h-full object-cover" />
                      ) : (
                        session.learner.name?.charAt(0) || '?'
                      )
                    ) : (
                      session.teacher.avatar?.startsWith('http') ? (
                        <img src={session.teacher.avatar} alt={session.teacher.name} className="w-full h-full object-cover" />
                      ) : (
                        session.teacher.name?.charAt(0) || '?'
                      )
                    )}
                  </div>
                  <span className="font-bold text-[#1a1a2e]">
                    {session.teacher.id === user?.id ? session.learner.name : session.teacher.name}
                  </span>
                </div>
              )}

              {/* Karma */}
              {session.status === 'completed' && session.karmaEarned > 0 && (
                <div className="flex items-center gap-2 bg-[#FFF0F5] p-3 rounded-xl mb-4">
                  <Sparkles className="w-5 h-5 text-[#FF2E97]" />
                  <span className="font-bold text-[#FF2E97]">
                    +{session.karmaEarned} Karma Points Earned!
                  </span>
                </div>
              )}

              {/* Jitsi Meet Link */}
              {session.meetLink ? (
                <div className="flex items-center gap-2 bg-[#E8F0FE] p-3 rounded-xl mb-4">
                  <Monitor className="w-5 h-5 text-[#79b8ff]" />
                  <a 
                    href={session.meetLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-1 font-medium text-[#79b8ff] hover:underline flex items-center gap-1"
                  >
                    Join Video Call (Jitsi)
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-[#F0F0F0] p-3 rounded-xl mb-4 text-sm">
                  <Monitor className="w-5 h-5 text-[#666]" />
                  <span className="text-[#666]">No video link yet. Click "Generate Video Link" to create one.</span>
                </div>
              )}

              {/* Actions */}
              {session.status === 'scheduled' && (
                <div className="mt-4 pt-4 border-t border-[#eee] grid grid-cols-2 gap-3">
                  {!session.meetLink && (
                    <button
                      onClick={() => handleGenerateMeet(session.id)}
                      disabled={generatingMeet === session.id}
                      className="flex items-center justify-center gap-2 bg-[#24292e] text-white py-3 rounded-xl font-bold hover:bg-[#1b1f23] transition-all disabled:opacity-50"
                    >
                      <Monitor className="w-5 h-5" />
                      {generatingMeet === session.id ? 'Generating...' : 'Generate Video Link'}
                    </button>
                  )}
                  {session.meetLink && (
                    <a
                      href={session.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 bg-[#24292e] text-white py-3 rounded-xl font-bold hover:bg-[#1b1f23] transition-all"
                    >
                      <Video className="w-5 h-5" />
                      Join Video Call
                    </a>
                  )}
                  <button
                    onClick={() => handleCompleteSession(session.id)}
                    className="flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-all"
                  >
                    <Check className="w-5 h-5" />
                    Mark Complete
                  </button>
                  <button
                    onClick={() => handleCancelSession(session.id)}
                    disabled={cancellingId === session.id}
                    className="flex items-center justify-center gap-2 bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition-all disabled:opacity-50"
                  >
                    <X className="w-5 h-5" />
                    {cancellingId === session.id ? 'Cancelling...' : 'Cancel'}
                  </button>
                </div>
              )}

              {/* Cancelled indicator */}
              {session.status === 'cancelled' && (
                <div className="mt-4 pt-4 border-t border-[#eee] text-center text-red-500 font-medium">
                  This session was cancelled
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
