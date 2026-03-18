'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Sparkles, Compass, Users, MessageCircle, Calendar,
  LogOut, Bell, Menu, X, Home
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, loading, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [loading, user, router])

  const handleLogout = async () => {
    await logout()
    router.push('/auth')
  }

  const navItems = [
    { href: '/app', icon: Home, label: 'Home' },
    { href: '/app/discover', icon: Compass, label: 'Discover' },
    { href: '/app/matches', icon: Users, label: 'Matches' },
    { href: '/app/sessions', icon: Calendar, label: 'Sessions' },
    { href: '/app/chat', icon: MessageCircle, label: 'Chat' },
    { href: '/app/profile', icon: Sparkles, label: 'Profile' },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF8F0] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#FF2E97] border-t-transparent"></div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-[#FFF8F0]">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b-3 border-[#1a1a2e]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/app" className="flex items-center gap-2">
              <img src="/seekho.png" alt="Seekho" className="h-10 w-auto" />
              <span className="text-xl font-black text-[#1a1a2e]">Seekho</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
                      isActive
                        ? 'bg-[#FF2E97] text-white'
                        : 'text-[#1a1a2e] hover:bg-[#FFF0F5]'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>

            {/* User Menu */}
            <div className="hidden md:flex items-center gap-4">
              <button className="p-2 rounded-xl hover:bg-[#FFF0F5] relative">
                <Bell size={20} className="text-[#1a1a2e]" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#FF2E97] rounded-full"></span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold bg-[#1a1a2e] text-white hover:bg-[#333] transition-all"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-[#1a1a2e]"
            >
              {isMenuOpen ? (
                <X size={24} className="text-white" />
              ) : (
                <Menu size={24} className="text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t-3 border-[#1a1a2e] p-4">
            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                      isActive
                        ? 'bg-[#FF2E97] text-white'
                        : 'text-[#1a1a2e] hover:bg-[#FFF0F5]'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold bg-[#1a1a2e] text-white"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
