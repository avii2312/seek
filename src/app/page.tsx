'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Star, Users, Video, Gift, Shield, ChevronRight,
  ArrowRight, Play, Sparkles, Heart, Award,
  Clock, MapPin, MessageCircle, Eye, RefreshCcw
} from 'lucide-react'

// ═══════════════════════════════════════════════════════════════════════════
// LANDING PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function LandingPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const showNotification = (message: string) => {
    setToastMessage(message)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      showNotification("Welcome to Seekho! Check your email to get started.")
      setEmail('')
    }
  }

  const handleAuth = (e: React.MouseEvent) => {
    e.preventDefault()
    router.push('/auth')
  }

  const scrollTo = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
    setIsMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#1a1a2e] font-sans overflow-x-hidden">
      {/* Dot Pattern Background */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 opacity-30"
        style={{ 
          backgroundImage: 'radial-gradient(#1a1a2e 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-white border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] px-6 py-4 rounded-xl flex items-center gap-3 animate-fade-in-up">
          <span className="text-[#B8FF00] text-xl">✓</span>
          <span className="font-bold">{toastMessage}</span>
        </div>
      )}

      {/* ═══════════════ NAVIGATION ═══════════════ */}
      <nav className="sticky top-0 z-40 bg-[#FFF8F0]/95 backdrop-blur-sm border-b-3 border-[#1a1a2e]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div
            className="flex items-center gap-2"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', damping: 12, stiffness: 200 }}
            aria-label="Seekho Logo"
          >
            <img src="/seekho.png" alt="Seekho" className="h-12 md:h-14 w-auto" suppressHydrationWarning />
          </motion.div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollTo('features')} className="font-bold hover:text-[#00D4FF] hover:underline underline-offset-4 decoration-3 transition-colors">
              Features
            </button>
            <button onClick={() => scrollTo('how-it-works')} className="font-bold hover:text-[#00D4FF] hover:underline underline-offset-4 decoration-3 transition-colors">
              How It Works
            </button>
            <button onClick={() => scrollTo('testimonials')} className="font-bold hover:text-[#00D4FF] hover:underline underline-offset-4 decoration-3 transition-colors">
              Stories
            </button>
            <button 
              onClick={handleAuth}
              className="bg-gradient-to-r from-[#FF2E97] to-[#00D4FF] text-white px-6 py-2.5 rounded-full font-extrabold border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#1a1a2e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1a1a2e] transition-all"
            >
              Get Started
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle Menu"
          >
            <div className="space-y-1.5">
              <span className={`block w-6 h-0.5 bg-[#1a1a2e] transition-transform ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
              <span className={`block w-6 h-0.5 bg-[#1a1a2e] ${isMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`block w-6 h-0.5 bg-[#1a1a2e] transition-transform ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
            </div>
          </button>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white border-b-3 border-[#1a1a2e] p-6 flex flex-col gap-4 shadow-[4px_4px_0px_#1a1a2e]">
            <button onClick={() => scrollTo('features')} className="font-bold text-left">Features</button>
            <button onClick={() => scrollTo('how-it-works')} className="font-bold text-left">How It Works</button>
            <button onClick={() => scrollTo('testimonials')} className="font-bold text-left">Stories</button>
            <button onClick={handleAuth} className="bg-gradient-to-r from-[#FF2E97] to-[#00D4FF] text-white px-6 py-3 rounded-full font-extrabold">
              Get Started
            </button>
          </div>
        )}
      </nav>

      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section id="hero" className="relative py-20 md:py-32 overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-24 left-8 animate-bounce delay-100">
          <Star className="w-6 h-6 text-[#FFE600] fill-[#FFE600]" />
        </div>
        <div className="absolute top-96 right-20 animate-bounce delay-300">
          <Star className="w-5 h-5 text-[#FF2E97] fill-[#FF2E97]" />
        </div>
        <div className="absolute top-64 left-1/4 w-24 h-24 bg-[#00D4FF]/20 rounded-full blur-xl" />

        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12 relative z-10">
          {/* Hero Content */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl md:text-6xl font-black leading-tight mb-6">
              Swap Skills, <span className="text-[#FF2E97] relative">
                Grow Together
                <span className="absolute bottom-1 left-0 w-full h-4 bg-[#FFE600] -z-10 -rotate-1 opacity-60" />
              </span>
            </h1>
            <p className="text-lg md:text-xl text-[#555] mb-8 max-w-md mx-auto md:mx-0">
              Teach what you know, learn what you love. Connect with people worldwide and turn your expertise into karma points.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <button 
                onClick={handleAuth}
                className="bg-gradient-to-r from-[#FF2E97] to-[#00D4FF] text-white px-8 py-3.5 rounded-full font-extrabold text-lg border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#1a1a2e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1a1a2e] transition-all flex items-center gap-2"
              >
                Get Started Free
                <ChevronRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => showNotification("Demo video loading... (Placeholder)")}
                className="bg-white text-[#1a1a2e] px-8 py-3.5 rounded-full font-extrabold text-lg border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#1a1a2e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1a1a2e] transition-all flex items-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                Watch Demo
              </button>
            </div>
          </div>

          {/* Hero Visual - Animated Logo + Swap Cards */}
          <div className="flex-1 flex justify-center">
            <div className="relative w-72 h-72 md:w-96 md:h-96">
              {/* Big Animated Logo */}
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 12, stiffness: 150, delay: 0.2 }}
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative"
                >
                  <div className="w-28 h-28 md:w-36 md:h-36 rounded-3xl border-4 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] bg-white flex items-center justify-center overflow-hidden"
                    style={{
                      boxShadow: '6px 6px 0px #1a1a2e, 0 0 20px rgba(255,46,151,0.3), 0 0 40px rgba(0,212,255,0.2)',
                    }}
                  >
                    <img src="/seekho.png" alt="Seekho" className="h-20 md:h-28 w-auto" suppressHydrationWarning />
                  </div>
                </motion.div>
              </motion.div>

              {/* Left Card - Teacher */}
              <motion.div
                className="absolute top-4 left-0 w-36 h-42 bg-[#C8A2FF] rounded-2xl border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] flex flex-col items-center justify-center"
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', damping: 14, delay: 0.5 }}
              >
                <div className="w-12 h-12 rounded-full bg-[#FFCCE5] border-2 border-[#1a1a2e] mb-2" />
                <span className="bg-white px-3 py-1 rounded-full text-xs font-bold border-2 border-[#1a1a2e] text-[#FF2E97]">
                  Teaching
                </span>
              </motion.div>

              {/* Swap Arrows */}
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 md:w-80 flex justify-between items-center z-10 pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <motion.div
                  animate={{ x: [0, 6, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <RefreshCcw className="w-6 h-6 text-[#FF2E97]" />
                </motion.div>
                <motion.div
                  animate={{ x: [0, -6, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: 0.75 }}
                >
                  <RefreshCcw className="w-6 h-6 text-[#00D4FF]" />
                </motion.div>
              </motion.div>

              {/* Right Card - Learner */}
              <motion.div
                className="absolute bottom-4 right-0 w-36 h-42 bg-[#00D4FF] rounded-2xl border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] flex flex-col items-center justify-center"
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', damping: 14, delay: 0.7 }}
              >
                <div className="w-12 h-12 rounded-full bg-[#CBF3F0] border-2 border-[#1a1a2e] mb-2" />
                <span className="bg-white px-3 py-1 rounded-full text-xs font-bold border-2 border-[#1a1a2e] text-[#00D4FF]">
                  Learning
                </span>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURES SECTION ═══════════════ */}
      <section id="features" className="py-20 bg-white border-y-3 border-[#1a1a2e]">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-black text-center mb-4">Everything You Need</h2>
          <p className="text-[#666] text-center mb-12 text-lg">A complete ecosystem for skill exchange and community growth.</p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="bg-white p-6 rounded-xl border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] hover:-translate-y-1.5 hover:shadow-[6px_6px_0px_#1a1a2e] transition-all">
              <div className="w-16 h-16 bg-[#FFF8F0] rounded-xl border-3 border-[#1a1a2e] flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-[#FF2E97]" />
              </div>
              <h3 className="text-xl font-black mb-2">Match & Connect</h3>
              <p className="text-[#555] font-medium">Find people who want to learn what you teach using our smart algorithm.</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-6 rounded-xl border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] hover:-translate-y-1.5 hover:shadow-[6px_6px_0px_#1a1a2e] transition-all">
              <div className="w-16 h-16 bg-[#FFF8F0] rounded-xl border-3 border-[#1a1a2e] flex items-center justify-center mb-4">
                <Award className="w-8 h-8 text-[#FFE600]" />
              </div>
              <h3 className="text-xl font-black mb-2">Earn Karma Points</h3>
              <p className="text-[#555] font-medium">Get rewarded for helping others and build your reputation within the community.</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-6 rounded-xl border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] hover:-translate-y-1.5 hover:shadow-[6px_6px_0px_#1a1a2e] transition-all">
              <div className="w-16 h-16 bg-[#FFF8F0] rounded-xl border-3 border-[#1a1a2e] flex items-center justify-center mb-4">
                <Video className="w-8 h-8 text-[#00D4FF]" />
              </div>
              <h3 className="text-xl font-black mb-2">Learn Live Sessions</h3>
              <p className="text-[#555] font-medium">Schedule 1-on-1 video sessions and learn at your own pace.</p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-6 rounded-xl border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] hover:-translate-y-1.5 hover:shadow-[6px_6px_0px_#1a1a2e] transition-all">
              <div className="w-16 h-16 bg-[#FFF8F0] rounded-xl border-3 border-[#1a1a2e] flex items-center justify-center mb-4">
                <Gift className="w-8 h-8 text-[#B8FF00]" />
              </div>
              <h3 className="text-xl font-black mb-2">Unlock Rewards</h3>
              <p className="text-[#555] font-medium">Redeem karma for cool perks and stay motivated with streaks.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section id="how-it-works" className="py-24 relative">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-black text-center mb-12">Your Path to Mastery</h2>

          {/* Steps Container with Connecting Line */}
          <div className="relative flex flex-wrap justify-center gap-8">
            {/* Connecting Line (desktop only) */}
            <div className="hidden md:block absolute top-10 left-32 right-32 h-1 border-t-3 border-dashed border-[#1a1a2e] -z-10" />

            {/* Step 1 */}
            <div className="flex-1 min-w-[200px] max-w-[250px] text-center">
              <div className="w-20 h-20 bg-[#B8FF00] rounded-full border-3 border-[#1a1a2e] flex items-center justify-center mx-auto mb-6 text-3xl font-black shadow-[4px_4px_0px_#1a1a2e] hover:scale-110 hover:rotate-10 transition-transform">
                1
              </div>
              <h3 className="text-xl font-black mb-2">Create Profile</h3>
              <p className="text-[#555] font-medium">List skills you can teach and what you want to learn.</p>
            </div>

            {/* Step 2 */}
            <div className="flex-1 min-w-[200px] max-w-[250px] text-center">
              <div className="w-20 h-20 bg-[#00D4FF] rounded-full border-3 border-[#1a1a2e] flex items-center justify-center mx-auto mb-6 text-3xl font-black shadow-[4px_4px_0px_#1a1a2e] hover:scale-110 hover:rotate-10 transition-transform">
                2
              </div>
              <h3 className="text-xl font-black mb-2">Discover</h3>
              <p className="text-[#555] font-medium">Swipe through potential skill partners in your area.</p>
            </div>

            {/* Step 3 */}
            <div className="flex-1 min-w-[200px] max-w-[250px] text-center">
              <div className="w-20 h-20 bg-[#C8A2FF] rounded-full border-3 border-[#1a1a2e] flex items-center justify-center mx-auto mb-6 text-3xl font-black shadow-[4px_4px_0px_#1a1a2e] hover:scale-110 hover:rotate-10 transition-transform">
                3
              </div>
              <h3 className="text-xl font-black mb-2">Connect</h3>
              <p className="text-[#555] font-medium">Chat instantly and book your first session.</p>
            </div>

            {/* Step 4 */}
            <div className="flex-1 min-w-[200px] max-w-[250px] text-center">
              <div className="w-20 h-20 bg-[#FF2E97] text-white rounded-full border-3 border-[#1a1a2e] flex items-center justify-center mx-auto mb-6 text-3xl font-black shadow-[4px_4px_0px_#1a1a2e] hover:scale-110 hover:rotate-10 transition-transform">
                4
              </div>
              <h3 className="text-xl font-black mb-2">Grow</h3>
              <p className="text-[#555] font-medium">Learn together, earn points, and level up.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ TESTIMONIALS ═══════════════ */}
      <section id="testimonials" className="py-20 bg-[#C8A2FF] border-y-3 border-[#1a1a2e]">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-black text-center mb-12">Success Stories</h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Review 1 */}
            <div className="bg-white p-4 pb-8 shadow-[4px_4px_0px_#1a1a2e] rotate-[-2deg] hover:rotate-0 hover:scale-105 transition-all">
              <img 
                src="https://picsum.photos/seed/sarah/300/200" 
                alt="Sarah" 
                className="w-full h-40 object-cover border-2 border-[#1a1a2e] mb-4" 
              />
              <p className="italic font-semibold mb-4 text-[#444]">
                "I taught Spanish and learned Python coding in return. The Karma system makes it so addictive!"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF2E97] to-[#C8A2FF] border-2 border-[#1a1a2e] flex items-center justify-center text-white font-bold">
                  SJ
                </div>
                <div>
                  <strong>Sarah J.</strong>
                  <p className="text-xs text-[#666]">10 Swaps</p>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-white p-4 pb-8 shadow-[4px_4px_0px_#1a1a2e] rotate-[2deg] hover:rotate-0 hover:scale-105 transition-all">
              <img 
                src="https://picsum.photos/seed/mike/300/200" 
                alt="Mike" 
                className="w-full h-40 object-cover border-2 border-[#1a1a2e] mb-4" 
              />
              <p className="italic font-semibold mb-4 text-[#444]">
                "The video quality is great and I've met so many interesting people from around the world."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00D4FF] to-[#B8FF00] border-2 border-[#1a1a2e] flex items-center justify-center text-white font-bold">
                  MT
                </div>
                <div>
                  <strong>Mike T.</strong>
                  <p className="text-xs text-[#666]">24 Swaps</p>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="bg-white p-4 pb-8 shadow-[4px_4px_0px_#1a1a2e] rotate-[-2deg] hover:rotate-0 hover:scale-105 transition-all">
              <img 
                src="https://picsum.photos/seed/elena/300/200" 
                alt="Elena" 
                className="w-full h-40 object-cover border-2 border-[#1a1a2e] mb-4" 
              />
              <p className="italic font-semibold mb-4 text-[#444]">
                "Finally a platform that values my skills as a baker. I'm now learning digital marketing!"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FFE600] to-[#FF2E97] border-2 border-[#1a1a2e] flex items-center justify-center text-white font-bold">
                  ER
                </div>
                <div>
                  <strong>Elena R.</strong>
                  <p className="text-xs text-[#666]">5 Swaps</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <p className="font-black text-xl">10K+ Users • 50K+ Sessions • 1M+ Skills Swapped</p>
          </div>
        </div>
      </section>

      {/* ═══════════════ TRUST SECTION ═══════════════ */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-black mb-8">Your safety is our priority</h3>
          <div className="flex flex-wrap justify-center gap-6">
            <div className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-lg border-2 border-[#1a1a2e] shadow-[2px_2px_0px_#1a1a2e]">
              <Shield className="w-5 h-5 text-[#00D4FF]" />
              <span className="font-bold">Verified Profiles</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-lg border-2 border-[#1a1a2e] shadow-[2px_2px_0px_#1a1a2e]">
              <MessageCircle className="w-5 h-5 text-[#FF2E97]" />
              <span className="font-bold">Secure Messaging</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-5 py-2.5 rounded-lg border-2 border-[#1a1a2e] shadow-[2px_2px_0px_#1a1a2e]">
              <Shield className="w-5 h-5 text-[#B8FF00]" />
              <span className="font-bold">Privacy Protection</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA SECTION ═══════════════ */}
      <section className="py-24 bg-[#1a1a2e] text-white text-center relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-8 left-20">
          <Star className="w-6 h-6 text-[#00D4FF] opacity-50 animate-pulse" />
        </div>

        <div className="max-w-3xl mx-auto px-6 relative z-10">
          <h2 className="text-3xl md:text-5xl font-black mb-4">Ready to start swapping?</h2>
          <p className="text-[#ccc] text-lg mb-10">Join thousands of learners today. It's free!</p>
          
          <form onSubmit={handleSignup} className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
            <input 
              type="email" 
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 px-6 py-3 rounded-full border-3 border-white bg-white text-[#1a1a2e] font-semibold placeholder:text-[#999] focus:outline-none focus:ring-2 focus:ring-[#FF2E97]"
            />
            <button 
              type="submit"
              className="bg-gradient-to-r from-[#FF2E97] to-[#00D4FF] text-white px-8 py-3 rounded-full font-extrabold text-lg border-3 border-white shadow-[4px_4px_0px_#1a1a2e] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#1a1a2e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1a1a2e] transition-all whitespace-nowrap"
            >
              Sign Up Free
            </button>
          </form>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="bg-white pt-16 pb-8 border-t-3 border-[#1a1a2e]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <img src="/seekho.png" alt="Seekho" className="h-12 w-auto" />
              </div>
              <p className="text-[#666] font-medium">Teach. Learn. Connect.<br />The world is your classroom.</p>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-4 border-b-3 border-[#FF2E97] inline-block pb-1">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-[#555] font-medium hover:text-[#00D4FF] hover:underline">About Us</a></li>
                <li><a href="#" className="text-[#555] font-medium hover:text-[#00D4FF] hover:underline">Careers</a></li>
                <li><a href="#" className="text-[#555] font-medium hover:text-[#00D4FF] hover:underline">Blog</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-4 border-b-3 border-[#00D4FF] inline-block pb-1">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-[#555] font-medium hover:text-[#00D4FF] hover:underline">Help Center</a></li>
                <li><a href="#" className="text-[#555] font-medium hover:text-[#00D4FF] hover:underline">Safety</a></li>
                <li><a href="#" className="text-[#555] font-medium hover:text-[#00D4FF] hover:underline">Community</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-4 border-b-3 border-[#B8FF00] inline-block pb-1">Legal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-[#555] font-medium hover:text-[#00D4FF] hover:underline">Privacy</a></li>
                <li><a href="#" className="text-[#555] font-medium hover:text-[#00D4FF] hover:underline">Terms</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t-2 border-dashed border-[#1a1a2e] pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[#555] font-medium">© 2024 Seekho. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="text-[#1a1a2e] hover:text-[#FF2E97] transition-colors" aria-label="Twitter">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
              </a>
              <a href="#" className="text-[#1a1a2e] hover:text-[#FF2E97] transition-colors" aria-label="Instagram">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
