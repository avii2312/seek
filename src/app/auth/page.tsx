'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Mail, Lock, User, Eye, EyeOff, RefreshCcw, Star, ChevronRight, Heart, BookOpen } from 'lucide-react'
import * as api from '@/lib/api'
import { useAuth } from '@/lib/auth-context'

export default function AuthPage() {
  const router = useRouter()
  const { login: authLogin, user: currentUser } = useAuth()
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [loading, setLoading] = useState(false)
  
  // Skill selection state
  const [skills, setSkills] = useState<api.Skill[]>([])
  const [selectedTeachSkills, setSelectedTeachSkills] = useState<string[]>([])
  const [selectedLearnSkills, setSelectedLearnSkills] = useState<string[]>([])
  const [showSkillsModal, setShowSkillsModal] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser) router.push('/app')
  }, [currentUser, router])

  useEffect(() => {
    loadSkills()
  }, [])

  const loadSkills = async () => {
    try {
      const skillsData = await api.getSkills()
      setSkills(skillsData)
    } catch (error) {
      console.error('Error loading skills:', error)
      // Fallback skills if API fails
      setSkills([
        { id: '1', name: 'Python', category: 'Programming' },
        { id: '2', name: 'JavaScript', category: 'Programming' },
        { id: '3', name: 'React', category: 'Programming' },
        { id: '4', name: 'Spanish', category: 'Language' },
        { id: '5', name: 'French', category: 'Language' },
        { id: '6', name: 'Guitar', category: 'Music' },
        { id: '7', name: 'Piano', category: 'Music' },
        { id: '8', name: 'UI Design', category: 'Design' },
        { id: '9', name: 'Digital Marketing', category: 'Business' },
        { id: '10', name: 'Photography', category: 'Art' }
      ])
    }
  }

  const showNotification = (message: string) => {
    setToastMessage(message)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const toggleTeachSkill = (skillName: string) => {
    setSelectedTeachSkills(prev =>
      prev.includes(skillName)
        ? prev.filter(s => s !== skillName)
        : [...prev, skillName]
    )
  }

  const toggleLearnSkill = (skillName: string) => {
    setSelectedLearnSkills(prev =>
      prev.includes(skillName)
        ? prev.filter(s => s !== skillName)
        : [...prev, skillName]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (isLogin) {
      // Login using API
      try {
        const data = await api.login(formData.email, formData.password)
        authLogin(data.accessToken, data.refreshToken, data.user)
        showNotification("Welcome back! Logging you in...")
        router.push('/app')
      } catch (error: any) {
        showNotification(error.message || "Login failed")
      }
    } else {
      if (formData.password !== formData.confirmPassword) {
        showNotification("Passwords don't match!")
        setLoading(false)
        return
      }
      if (currentStep === 1) {
        // Validate basic info and move to skills step
        if (!formData.name.trim()) {
          showNotification("Name is required")
          setLoading(false)
          return
        }
        if (!formData.email.trim()) {
          showNotification("Email is required")
          setLoading(false)
          return
        }
        setCurrentStep(2)
        setShowSkillsModal(true)
        setLoading(false)
        return
      }
      // Complete registration with skills
      try {
        const data = await api.register({
          email: formData.email,
          password: formData.password,
          name: formData.name,
        })
        authLogin(data.accessToken, data.refreshToken, data.user)
        showNotification("Account created! Welcome to Seekho!")
        router.push('/app')
      } catch (error: any) {
        showNotification(error.message || "Registration failed")
      }
    }
    setLoading(false)
  }

  const toggleAuthMode = () => {
    setIsLogin(!isLogin)
    setFormData({ name: '', email: '', password: '', confirmPassword: '' })
    setSelectedTeachSkills([])
    setSelectedLearnSkills([])
    setCurrentStep(1)
  }

  const handleCompleteRegistration = async () => {
    setLoading(true)
    try {
      const data = await api.register({
        email: formData.email,
        password: formData.password,
        name: formData.name,
      })
      authLogin(data.accessToken, data.refreshToken, data.user)
      showNotification("Account created! Welcome to Seekho!")
      router.push('/app')
    } catch (error: any) {
      showNotification(error.message || "Registration failed")
    }
    setLoading(false)
  }

  const skillCategories = [...new Set(skills.map(s => s.category))]

  return (
    <div className="min-h-screen bg-[#FFF8F0] flex">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 bg-white border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] px-6 py-4 rounded-xl flex items-center gap-3 animate-fade-in-up">
          <span className="text-[#B8FF00] text-xl">✓</span>
          <span className="font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#FF2E97] via-[#C8A2FF] to-[#00D4FF] p-12 flex-col justify-between relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-8 left-8 animate-bounce">
          <Star className="w-8 h-8 text-white fill-white" />
        </div>
        <div className="absolute top-1/3 right-16 animate-bounce delay-300">
          <Star className="w-6 h-6 text-[#FFE600] fill-[#FFE600]" />
        </div>
        <div className="absolute bottom-32 left-20 animate-bounce delay-500">
          <Star className="w-5 h-5 text-white fill-white opacity-60" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <img src="/seekho.png" alt="Seekho" className="h-24 w-auto" />
            <span className="text-5xl font-black text-white">Seekho</span>
          </div>
          
          <h1 className="text-5xl font-black text-white mb-6 leading-tight">
            Swap Skills,
            <span className="relative">
              Grow Together
              <span className="absolute bottom-2 left-0 w-full h-6 bg-[#FFE600] -z-10 -rotate-1 opacity-60" />
            </span>
          </h1>
          
          <p className="text-xl text-white/90 font-medium max-w-md">
            Join thousands of learners and teachers worldwide. Teach what you know, learn what you love.
          </p>

          <div className="mt-12 grid grid-cols-3 gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center border-2 border-white/30">
              <div className="text-3xl font-black text-white">10K+</div>
              <div className="text-sm text-white/80 font-medium">Users</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center border-2 border-white/30">
              <div className="text-3xl font-black text-white">50K+</div>
              <div className="text-sm text-white/80 font-medium">Sessions</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center border-2 border-white/30">
              <div className="text-3xl font-black text-white">1M+</div>
              <div className="text-sm text-white/80 font-medium">Skills Swapped</div>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-white/80 font-medium">Already have an account?</p>
          <button 
            onClick={() => router.push('/')}
            className="mt-2 text-white font-bold flex items-center gap-2 hover:gap-3 transition-all"
          >
            Back to Home <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <img src="/seekho.png" alt="Seekho" className="h-20 w-auto" />
            <span className="text-3xl font-black text-[#1a1a2e]">Seekho</span>
          </div>

          <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[8px_8px_0px_#1a1a2e] p-8">
            {/* Step Indicator (Registration only) */}
            {!isLogin && (
              <div className="flex items-center justify-center gap-2 mb-6">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${
                  currentStep >= 1 ? 'bg-[#FF2E97] text-white border-[#FF2E97]' : 'bg-white text-[#666] border-[#1a1a2e]'
                }`}>
                  1
                </div>
                <div className="w-12 h-1 bg-[#1a1a2e]" />
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${
                  currentStep >= 2 ? 'bg-[#00D4FF] text-white border-[#00D4FF]' : 'bg-white text-[#666] border-[#1a1a2e]'
                }`}>
                  2
                </div>
              </div>
            )}

            <h2 className="text-3xl font-black text-center mb-2">
              {isLogin ? 'Welcome Back!' : currentStep === 1 ? 'Create Account' : 'Select Your Skills'}
            </h2>
            <p className="text-[#666] text-center mb-8 font-medium">
              {isLogin 
                ? 'Sign in to continue your learning journey' 
                : currentStep === 1 
                ? 'Start swapping skills today' 
                : 'Tell us what you can teach and want to learn'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Step 1: Basic Info */}
              {currentStep === 1 && (
                <>
                  <div>
                    <label className="block font-bold text-sm mb-2 text-[#555]">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#666]" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Enter your name"
                        required={!isLogin}
                        className="w-full pl-12 pr-4 py-3 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97] focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-sm mb-2 text-[#555]">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#666]" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email"
                        required
                        className="w-full pl-12 pr-4 py-3 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97] focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-sm mb-2 text-[#555]">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#666]" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Enter your password"
                        required
                        className="w-full pl-12 pr-12 py-3 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97] focus:border-transparent transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#666] hover:text-[#1a1a2e]"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password - Only shown during registration */}
                  {!isLogin && (
                    <>
                      <label className="block font-bold text-sm mb-2 text-[#555]">Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#666]" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          placeholder="Confirm your password"
                          required={!isLogin}
                          className="w-full pl-12 pr-4 py-3 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97] focus:border-transparent transition-all"
                        />
                      </div>
                    </>
                  )}
                </>
              )}

              {/* Step 2: Skills Selection */}
              {currentStep === 2 && !isLogin && (
                <div className="space-y-6">
                  {/* Skills I Can Teach */}
                  <div>
                    <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-[#FF2E97]">
                      <BookOpen className="w-5 h-5" />
                      I Can Teach
                    </h3>
                    <p className="text-sm text-[#666] mb-3">Select skills you're confident teaching</p>
                    <div className="space-y-2">
                      {skillCategories.map(category => (
                        <div key={category}>
                          <p className="font-bold text-xs text-[#666] uppercase mb-2">{category}</p>
                          <div className="flex flex-wrap gap-2">
                            {skills.filter(s => s.category === category).map(skill => (
                              <button
                                key={skill.id}
                                type="button"
                                onClick={() => toggleTeachSkill(skill.name)}
                                className={`px-3 py-1.5 rounded-full text-sm font-bold border-2 border-[#1a1a2e] transition-all ${
                                  selectedTeachSkills.includes(skill.name)
                                    ? 'bg-[#FF2E97] text-white'
                                    : 'bg-white text-[#1a1a2e] hover:bg-[#FFF0F5]'
                                }`}
                              >
                                {skill.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Skills I Want to Learn */}
                  <div>
                    <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-[#00D4FF]">
                      <Heart className="w-5 h-5" />
                      I Want to Learn
                    </h3>
                    <p className="text-sm text-[#666] mb-3">Select skills you're interested in learning</p>
                    <div className="space-y-2">
                      {skillCategories.map(category => (
                        <div key={category}>
                          <p className="font-bold text-xs text-[#666] uppercase mb-2">{category}</p>
                          <div className="flex flex-wrap gap-2">
                            {skills.filter(s => s.category === category).map(skill => (
                              <button
                                key={skill.id}
                                type="button"
                                onClick={() => toggleLearnSkill(skill.name)}
                                className={`px-3 py-1.5 rounded-full text-sm font-bold border-2 border-[#1a1a2e] transition-all ${
                                  selectedLearnSkills.includes(skill.name)
                                    ? 'bg-[#00D4FF] text-white'
                                    : 'bg-white text-[#1a1a2e] hover:bg-[#E0F7FF]'
                                }`}
                              >
                                {skill.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Selected Skills Summary */}
                  <div className="bg-[#FFF8F0] p-4 rounded-xl border-2 border-[#1a1a2e]">
                    <p className="font-bold text-sm mb-2">Selected:</p>
                    <p className="text-xs text-[#666]">
                      Teaching: {selectedTeachSkills.length > 0 ? selectedTeachSkills.join(', ') : 'None'}
                    </p>
                    <p className="text-xs text-[#666]">
                      Learning: {selectedLearnSkills.length > 0 ? selectedLearnSkills.join(', ') : 'None'}
                    </p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#FF2E97] to-[#00D4FF] text-white py-4 rounded-xl font-extrabold text-lg border-3 border-[#1a1a2e] shadow-[4px_4px_0px_#1a1a2e] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_#1a1a2e] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#1a1a2e] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <RefreshCcw className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    {isLogin 
                      ? 'Sign In' 
                      : currentStep === 1 
                      ? 'Continue to Skills' 
                      : 'Complete Registration'}
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              {/* Skip Button (Step 2) */}
              {currentStep === 2 && (
                <button
                  type="button"
                  onClick={handleCompleteRegistration}
                  disabled={loading}
                  className="w-full bg-white text-[#1a1a2e] py-3 rounded-xl font-bold border-3 border-[#1a1a2e] hover:bg-[#FFF0F5] transition-all"
                >
                  Skip for Now
                </button>
              )}
            </form>

            <div className="mt-6 text-center">
              <p className="text-[#666] font-medium">
                {isLogin ? "Don't have an account?" : 'Already have an account?'}
                <button
                  onClick={toggleAuthMode}
                  className="ml-2 font-bold text-[#FF2E97] hover:underline"
                >
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </button>
              </p>
            </div>

            {/* Social Login */}
            <div className="mt-8">
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-[#1a1a2e]/20" />
                <span className="text-sm font-bold text-[#666]">Or continue with</span>
                <div className="flex-1 h-px bg-[#1a1a2e]/20" />
              </div>

              <div className="flex gap-4 mt-4">
                <button className="flex-1 bg-white py-3 rounded-xl border-3 border-[#1a1a2e] font-bold hover:bg-[#FFF0F5] transition-colors flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </button>
                <button className="flex-1 bg-white py-3 rounded-xl border-3 border-[#1a1a2e] font-bold hover:bg-[#FFF0F5] transition-colors flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/>
                  </svg>
                  Facebook
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Back to Home */}
          <div className="lg:hidden mt-6 text-center">
            <button 
              onClick={() => router.push('/')}
              className="text-[#666] font-medium flex items-center justify-center gap-2"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
