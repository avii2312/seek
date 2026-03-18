'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users, Heart, MessageCircle, Sparkles } from 'lucide-react'
import * as api from '@/lib/api'
import { useAuth } from '@/lib/auth-context'

export default function MatchesPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [matches, setMatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) loadMatches()
  }, [user])

  const loadMatches = async () => {
    try {
      const data = await api.getMatches()
      setMatches(data)
    } catch (error) {
      console.error('Error loading matches:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChat = async (matchUserId: string) => {
    try {
      await api.createConversation(matchUserId)
      router.push('/app/chat')
    } catch (error) {
      console.error('Error starting chat:', error)
    }
  }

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
        <h1 className="text-3xl font-black text-[#1a1a2e] mb-2">Your Matches</h1>
        <p className="text-[#666]">People you've connected with!</p>
      </div>

      {matches.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-16 h-16 mx-auto text-[#666] mb-4" />
          <h2 className="text-xl font-bold text-[#1a1a2e] mb-2">No Matches Yet</h2>
          <p className="text-[#666]">Start swiping on Discover to find matches!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {matches.map((match: any, index: number) => {
            const matchKey = match.matchId ? `${match.matchId}-${match.id}` : `${index}`
            return (
              <div
                key={matchKey}
                className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6 text-center"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-[#FF2E97] via-[#C8A2FF] to-[#00D4FF] rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
                  {match.avatar?.startsWith('http') ? (
                    <img src={match.avatar} alt={match.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl font-black text-white">
                      {match.name?.charAt(0) || '?'}
                    </span>
                  )}
                </div>

                <h3 className="font-black text-lg text-[#1a1a2e]">{match.name}</h3>

                {match.matchPercentage !== undefined && (
                  <div className="flex items-center justify-center gap-1 mt-2 mb-3">
                    <Heart className="w-4 h-4 text-[#FF2E97] fill-[#FF2E97]" />
                    <span className="font-bold text-[#FF2E97]">{match.matchPercentage}% Match</span>
                  </div>
                )}

                {match.teachSkills && match.teachSkills.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-1 mb-3">
                    {match.teachSkills.slice(0, 3).map((ts: any) => (
                      <span key={ts.id} className="px-2 py-1 bg-[#00D4FF] text-white rounded-full text-xs font-bold">
                        {ts.skill?.name || ts.name}
                      </span>
                    ))}
                  </div>
                )}

                {match.karmaPoints !== undefined && (
                  <div className="flex items-center justify-center gap-1 text-[#666] text-sm mb-4">
                    <Sparkles className="w-4 h-4" />
                    <span>{match.karmaPoints} karma</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => handleChat(match.id)}
                    className="flex-1 flex items-center justify-center gap-2 bg-[#FF2E97] text-white py-2 rounded-xl font-bold hover:bg-[#E61E87] transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Chat
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
