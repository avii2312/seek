'use client'

import Link from 'next/link'
import {
  Compass, Users, Calendar, MessageCircle, Sparkles,
  ArrowRight
} from 'lucide-react'
import { useAuth } from '@/lib/auth-context'

export default function HomePage() {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#FF2E97] border-t-transparent"></div>
      </div>
    )
  }

  const quickActions = [
    {
      href: '/app/discover',
      icon: Compass,
      label: 'Discover',
      description: 'Find people to swap skills with',
      color: 'bg-gradient-to-br from-[#FF2E97] to-[#FF6EC7]',
      shadowColor: 'shadow-[#FF2E97]'
    },
    {
      href: '/app/matches',
      icon: Users,
      label: 'Matches',
      description: 'See your connections',
      color: 'bg-gradient-to-br from-[#00D4FF] to-[#00B8E6]',
      shadowColor: 'shadow-[#00D4FF]'
    },
    {
      href: '/app/sessions',
      icon: Calendar,
      label: 'Sessions',
      description: 'Manage your sessions',
      color: 'bg-gradient-to-br from-[#B8FF00] to-[#A3E800]',
      shadowColor: 'shadow-[#B8FF00]'
    },
    {
      href: '/app/chat',
      icon: MessageCircle,
      label: 'Messages',
      description: 'Chat with your matches',
      color: 'bg-gradient-to-br from-[#C8A2FF] to-[#A855F7]',
      shadowColor: 'shadow-[#C8A2FF]'
    },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-[#FF2E97] via-[#C8A2FF] to-[#00D4FF] rounded-3xl p-8 mb-8 text-white">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-3xl font-black text-[#1a1a2e] overflow-hidden">
            {user.avatar?.startsWith('http') ? (
              <img src={user.avatar} alt={user.name || ''} className="w-full h-full object-cover" />
            ) : (
              user.name?.charAt(0) || '?'
            )}
          </div>
          <div>
            <h1 className="text-3xl font-black">Welcome back, {user.name}!</h1>
            <p className="text-white/90">Ready to swap some skills today?</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl font-black">{user.karmaPoints || 0}</div>
            <div className="text-sm font-medium">Karma Points</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl font-black">{user.sessionsCompleted || 0}</div>
            <div className="text-sm font-medium">Sessions</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-3xl font-black">{user.dayStreak || 0}</div>
            <div className="text-sm font-medium">Day Streak</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <h2 className="text-2xl font-black text-[#1a1a2e] mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 gap-4 mb-8">
        {quickActions.map((action) => {
          const Icon = action.icon
          return (
            <Link
              key={action.href}
              href={action.href}
              className={`${action.color} ${action.shadowColor} shadow-[4px_4px_0px_#1a1a2e] rounded-2xl p-6 text-white hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#1a1a2e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1a1a2e] transition-all`}
            >
              <Icon className="w-8 h-8 mb-3" />
              <h3 className="text-xl font-black mb-1">{action.label}</h3>
              <p className="text-white/90 text-sm">{action.description}</p>
            </Link>
          )
        })}
      </div>

      {/* Your Skills */}
      <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-[#1a1a2e]">Your Skills</h2>
          <Link href="/app/profile" className="flex items-center gap-1 text-[#FF2E97] font-bold">
            Edit <ArrowRight size={16} />
          </Link>
        </div>

        <div className="space-y-4">
          {user.teachSkills && user.teachSkills.length > 0 && (
            <div>
              <p className="font-bold text-sm text-[#666] mb-2">You Can Teach</p>
              <div className="flex flex-wrap gap-2">
                {user.teachSkills.map((ts: any) => (
                  <span key={ts.id} className="px-3 py-1 bg-[#00D4FF] text-white rounded-full text-sm font-bold">
                    {ts.skill.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {user.learnSkills && user.learnSkills.length > 0 && (
            <div>
              <p className="font-bold text-sm text-[#666] mb-2">You Want to Learn</p>
              <div className="flex flex-wrap gap-2">
                {user.learnSkills.map((ls: any) => (
                  <span key={ls.id} className="px-3 py-1 bg-[#FF2E97] text-white rounded-full text-sm font-bold">
                    {ls.skill.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(!user.teachSkills || user.teachSkills.length === 0) &&
           (!user.learnSkills || user.learnSkills.length === 0) && (
            <div className="text-center py-4">
              <p className="text-[#666] mb-4">You haven't added any skills yet</p>
              <Link href="/app/profile" className="inline-flex items-center gap-2 bg-[#1a1a2e] text-white px-6 py-3 rounded-xl font-bold">
                <Sparkles className="w-5 h-5" />
                Add Your Skills
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Sessions */}
      <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-[#1a1a2e]">Upcoming Sessions</h2>
          <Link href="/app/sessions" className="flex items-center gap-1 text-[#FF2E97] font-bold">
            View All <ArrowRight size={16} />
          </Link>
        </div>
        <div className="text-center py-8">
          <Calendar className="w-12 h-12 mx-auto text-[#666] mb-3" />
          <p className="text-[#666]">No upcoming sessions</p>
          <Link href="/app/discover" className="inline-flex items-center gap-2 mt-4 bg-[#FF2E97] text-white px-6 py-3 rounded-xl font-bold">
            <Compass className="w-5 h-5" />
            Find Someone to Learn With
          </Link>
        </div>
      </div>
    </div>
  )
}
