// API Utility functions for Seekho

// Use relative URL for API calls - works in both dev and production
const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api'

// Types
export interface User {
  id: string
  email: string
  name: string | null
  avatar: string | null
  bio: string | null
  karmaPoints: number
  sessionsCompleted: number
  dayStreak: number
  city?: string | null
  country?: string | null
  latitude?: number | null
  longitude?: number | null
  isOnline?: boolean
  lastSeenAt?: string | null
  teachSkills?: UserSkill[]
  learnSkills?: UserSkill[]
}

export interface UserSkill {
  id: string
  level: string
  skill: {
    id: string
    name: string
    category: string
  }
}

export interface Skill {
  id: string
  name: string
  category: string
}

export interface Session {
  id: string
  skillTaught: string
  skillLearned: string
  date: string
  duration: number
  status: string
  karmaEarned: number
  meetLink?: string | null
  teacher?: User
  learner?: User
  partner?: string
  partnerAvatar?: string
}

export interface Match {
  id: string
  name: string
  avatar: string | null
  age?: number
  location?: string
  bio?: string
  karma: number
  sessionsCompleted?: number
  canTeach?: string[]
  wantsToLearn?: string[]
  matchPercentage?: number
}

export interface Reward {
  id: string
  name: string
  description: string
  cost: number
  icon: string
  available: boolean
}

// Authenticated fetch wrapper with auto-refresh
async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  let res = await fetch(url, { ...options, headers })

  // Auto-refresh on 401
  if (res.status === 401 && token) {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null
    if (refreshToken) {
      const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })

      if (refreshRes.ok) {
        const data = await refreshRes.json()
        localStorage.setItem('accessToken', data.accessToken)
        localStorage.setItem('refreshToken', data.refreshToken)

        headers['Authorization'] = `Bearer ${data.accessToken}`
        res = await fetch(url, { ...options, headers })
      } else {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
      }
    }
  }

  return res
}

// Auth API
export async function login(email: string, password: string): Promise<any> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || 'Login failed')
  }
  return res.json()
}

export async function register(data: {
  email: string
  password: string
  name: string
  teachSkills?: string[]
  learnSkills?: string[]
}): Promise<any> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || 'Registration failed')
  }
  return res.json()
}

export async function getCurrentUser(): Promise<User> {
  const res = await authFetch(`${API_BASE}/auth/me`)
  if (!res.ok) throw new Error('Not authenticated')
  const data = await res.json()
  return data.user
}

// Users API
export async function getUsers(): Promise<User[]> {
  const res = await authFetch(`${API_BASE}/users`)
  if (!res.ok) throw new Error('Failed to fetch users')
  return res.json()
}

export async function getUser(id: string): Promise<User> {
  const res = await authFetch(`${API_BASE}/users?id=${id}`)
  if (!res.ok) throw new Error('Failed to fetch user')
  return res.json()
}

export async function updateUser(_id: string, data: Partial<User>): Promise<User> {
  const res = await authFetch(`${API_BASE}/users`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to update user')
  return res.json()
}

export async function updateUserSkills(data: {
  teachSkills: Array<{ name: string; category?: string; level?: string }>
  learnSkills: Array<{ name: string; category?: string; level?: string }>
}): Promise<User> {
  const res = await authFetch(`${API_BASE}/users/skills`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to update user skills')
  return res.json()
}

export async function createSkill(data: { name: string; category: string }): Promise<Skill> {
  const res = await fetch(`${API_BASE}/skills`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to create skill')
  return res.json()
}

export async function updateLocation(data: {
  latitude?: number
  longitude?: number
  city?: string
  country?: string
}): Promise<any> {
  const res = await authFetch(`${API_BASE}/users/location`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to update location')
  return res.json()
}

// Skills API
export async function getSkills(): Promise<Skill[]> {
  const res = await fetch(`${API_BASE}/skills`)
  if (!res.ok) throw new Error('Failed to fetch skills')
  const data = await res.json()
  // Handle both array response and object with skills property
  return Array.isArray(data) ? data : data.skills || []
}

// Sessions API
export async function getSessions(userId?: string): Promise<Session[]> {
  const url = userId ? `${API_BASE}/sessions?userId=${userId}` : `${API_BASE}/sessions`
  const res = await authFetch(url)
  if (!res.ok) throw new Error('Failed to fetch sessions')
  return res.json()
}

export async function createSession(data: {
  skillTaught: string
  skillLearned: string
  date: string
  duration: number
  teacherId: string
  learnerId: string
}): Promise<Session> {
  const res = await authFetch(`${API_BASE}/sessions`, {
    method: 'POST',
    body: JSON.stringify(data)
  })
  if (!res.ok) throw new Error('Failed to create session')
  return res.json()
}

export async function updateSession(id: string, data: { status: string; karmaEarned?: number; generateMeetLink?: boolean }): Promise<Session> {
  const res = await authFetch(`${API_BASE}/sessions`, {
    method: 'PUT',
    body: JSON.stringify({ id, ...data })
  })
  if (!res.ok) throw new Error('Failed to update session')
  return res.json()
}

// Discovery API
export async function discoverUsers(params: {
  latitude?: number
  longitude?: number
  radius?: number
  page?: number
  limit?: number
  locationMode?: 'nearby' | 'global' | 'city'
  city?: string
  skills?: string[]
  skillType?: 'teach' | 'learn' | 'both'
  sortBy?: 'distance' | 'matchScore' | 'recent'
}): Promise<{ users: any[]; pagination: { page: number; limit: number; total: number; totalPages: number; hasMore: boolean } }> {
  const searchParams = new URLSearchParams()
  
  if (params.latitude) searchParams.set('lat', params.latitude.toString())
  if (params.longitude) searchParams.set('lng', params.longitude.toString())
  if (params.radius) searchParams.set('radius', params.radius.toString())
  if (params.page) searchParams.set('page', params.page.toString())
  if (params.limit) searchParams.set('limit', params.limit.toString())
  if (params.locationMode) searchParams.set('locationMode', params.locationMode)
  if (params.city) searchParams.set('city', params.city)
  if (params.skills?.length) searchParams.set('skills', params.skills.join(','))
  if (params.skillType) searchParams.set('skillType', params.skillType)
  if (params.sortBy) searchParams.set('sortBy', params.sortBy)
  
  const res = await authFetch(`${API_BASE}/discover?${searchParams.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch discover users')
  return res.json()
}

// Matches API
export async function getMatches(): Promise<any[]> {
  const res = await authFetch(`${API_BASE}/matches?type=matches`)
  if (!res.ok) throw new Error('Failed to fetch matches')
  const data = await res.json()
  if (Array.isArray(data)) return data
  return (data.matches || []).map((m: any) => ({
    ...m.user,
    matchPercentage: m.matchScore,
    matchId: m.matchId,
  }))
}

export async function likeUser(likeeId: string): Promise<{ isMutual: boolean }> {
  const res = await authFetch(`${API_BASE}/matches`, {
    method: 'POST',
    body: JSON.stringify({ likeeId })
  })
  if (!res.ok) throw new Error('Failed to like user')
  const data = await res.json()
  return { isMutual: data.isMutual ?? data.match?.isMutual ?? false }
}

// Rewards API
export async function getRewards(): Promise<Reward[]> {
  const res = await fetch(`${API_BASE}/rewards`)
  if (!res.ok) throw new Error('Failed to fetch rewards')
  return res.json()
}

export async function claimReward(rewardId: string): Promise<{ success: boolean }> {
  const res = await authFetch(`${API_BASE}/rewards`, {
    method: 'POST',
    body: JSON.stringify({ rewardId })
  })
  if (!res.ok) throw new Error('Failed to claim reward')
  return res.json()
}

// Conversations API
export async function getConversations(): Promise<any> {
  const res = await authFetch(`${API_BASE}/conversations`)
  if (!res.ok) throw new Error('Failed to fetch conversations')
  return res.json()
}

export async function getConversation(id: string): Promise<any> {
  const res = await authFetch(`${API_BASE}/conversations/${id}`)
  if (!res.ok) throw new Error('Failed to fetch conversation')
  return res.json()
}

export async function createConversation(otherUserId: string): Promise<any> {
  const res = await authFetch(`${API_BASE}/conversations`, {
    method: 'POST',
    body: JSON.stringify({ otherUserId })
  })
  if (!res.ok) throw new Error('Failed to create conversation')
  return res.json()
}

export async function getMessages(conversationId: string, page = 1): Promise<any> {
  const res = await authFetch(`${API_BASE}/conversations/${conversationId}/messages?page=${page}`)
  if (!res.ok) throw new Error('Failed to fetch messages')
  return res.json()
}

export async function sendMessage(conversationId: string, content: string): Promise<any> {
  const res = await authFetch(`${API_BASE}/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ content })
  })
  if (!res.ok) throw new Error('Failed to send message')
  return res.json()
}

// Seed API
export async function seedDatabase(): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/seed`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed to seed database')
  return res.json()
}

export async function checkSeedStatus(): Promise<{ seeded: boolean; counts: { users: number; skills: number; rewards: number } }> {
  const res = await fetch(`${API_BASE}/seed`)
  if (!res.ok) throw new Error('Failed to check seed status')
  return res.json()
}

// Helper to extract skills from user response
export function getTeachSkills(user: any): string[] {
  return user.teachSkills?.map((s: any) => s.skill?.name || s.name) || []
}

export function getLearnSkills(user: any): string[] {
  return user.learnSkills?.map((s: any) => s.skill?.name || s.name) || []
}
