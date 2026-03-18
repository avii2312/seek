'use client'

import { useEffect, useState, useCallback } from 'react'
import { Heart, X, Sparkles, MapPin, Star, Globe, Crosshair, Search, Filter, SlidersHorizontal, ChevronDown, Loader2 } from 'lucide-react'
import * as api from '@/lib/api'
import { useAuth } from '@/lib/auth-context'

interface DiscoverUser extends api.User {
  distance?: number
  matchScore?: number
  hasLocation?: boolean
}

type LocationMode = 'nearby' | 'global' | 'city'
type SkillType = 'teach' | 'learn' | 'both'
type SortBy = 'distance' | 'matchScore' | 'recent'

export default function DiscoverPage() {
  const { user: currentUser } = useAuth()
  
  // State for users and pagination
  const [users, setUsers] = useState<DiscoverUser[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [total, setTotal] = useState(0)
  
  // State for filters
  const [locationMode, setLocationMode] = useState<LocationMode>('nearby')
  const [radius, setRadius] = useState(50)
  const [citySearch, setCitySearch] = useState('')
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [skillType, setSkillType] = useState<SkillType>('both')
  const [sortBy, setSortBy] = useState<SortBy>('matchScore')
  const [showFilters, setShowFilters] = useState(false)
  const [showSkillsDropdown, setShowSkillsDropdown] = useState(false)
  
  // Toast state
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // Available skills (loaded from API)
  const [allSkills, setAllSkills] = useState<api.Skill[]>([])
  const [skillCategories, setSkillCategories] = useState<string[]>([])

  // Load skills on mount
  useEffect(() => {
    loadSkills()
  }, [])

  const loadSkills = async () => {
    try {
      const skills = await api.getSkills()
      setAllSkills(skills)
      setSkillCategories([...new Set(skills.map(s => s.category))])
    } catch (error) {
      console.error('Error loading skills:', error)
    }
  }

  // Load users when filters change
  const loadUsers = useCallback(async (resetUsers = true) => {
    if (resetUsers) {
      setLoading(true)
      setPage(1)
    } else {
      setLoadingMore(true)
    }

    try {
      const currentPage = resetUsers ? 1 : page + 1
      
      const result = await api.discoverUsers({
        latitude: locationMode === 'nearby' ? (currentUser?.latitude || 0) : undefined,
        longitude: locationMode === 'nearby' ? (currentUser?.longitude || 0) : undefined,
        radius: locationMode === 'nearby' ? radius : undefined,
        page: currentPage,
        limit: 20,
        locationMode,
        city: locationMode === 'city' ? citySearch : undefined,
        skills: selectedSkills.length > 0 ? selectedSkills : undefined,
        skillType,
        sortBy,
      })

      const newUsers = result.users || []
      
      if (resetUsers) {
        setUsers(newUsers)
      } else {
        setUsers(prev => [...prev, ...newUsers])
      }
      
      setHasMore(result.pagination.hasMore)
      setTotal(result.pagination.total)
      setPage(currentPage)
    } catch (error) {
      console.error('Error loading users:', error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [locationMode, radius, citySearch, selectedSkills, skillType, sortBy, currentUser, page])

  // Reload when filters change
  useEffect(() => {
    if (currentUser) {
      loadUsers(true)
    }
  }, [locationMode, radius, citySearch, selectedSkills, skillType, sortBy, currentUser])

  const handleLike = async (user: DiscoverUser) => {
    try {
      const result = await api.likeUser(user.id)
      if (result.isMutual) {
        setToastMessage(`It's a match with ${user.name}!`)
      } else {
        setToastMessage(`You liked ${user.name}`)
      }
      setShowToast(true)
      setTimeout(() => setShowToast(false), 3000)

      // Remove liked user from list
      setUsers(prev => prev.filter(u => u.id !== user.id))
      setTotal(prev => prev - 1)
    } catch (error) {
      console.error('Like error:', error)
    }
  }

  const handlePass = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId))
    setTotal(prev => prev - 1)
  }

  const toggleSkill = (skillName: string) => {
    setSelectedSkills(prev =>
      prev.includes(skillName)
        ? prev.filter(s => s !== skillName)
        : [...prev, skillName]
    )
  }

  const clearFilters = () => {
    setLocationMode('nearby')
    setRadius(50)
    setCitySearch('')
    setSelectedSkills([])
    setSkillType('both')
    setSortBy('matchScore')
  }

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      loadUsers(false)
    }
  }

  // Get unique skill names
  const skillNames = [...new Set(allSkills.map(s => s.name))]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#FF2E97] border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 bg-white border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] px-6 py-4 rounded-xl flex items-center gap-3 animate-fade-in-up">
          <span className="text-[#B8FF00] text-xl">✓</span>
          <span className="font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[#1a1a2e] mb-2">Discover</h1>
        <p className="text-[#666]">Find people to swap skills with!</p>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6 mb-8">
        {/* Location Mode Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setLocationMode('nearby')}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold transition-all ${
              locationMode === 'nearby'
                ? 'bg-[#FF2E97] text-white'
                : 'bg-gray-100 text-[#1a1a2e] hover:bg-gray-200'
            }`}
          >
            <Crosshair className="w-5 h-5" />
            Near Me
          </button>
          <button
            onClick={() => setLocationMode('global')}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold transition-all ${
              locationMode === 'global'
                ? 'bg-[#FF2E97] text-white'
                : 'bg-gray-100 text-[#1a1a2e] hover:bg-gray-200'
            }`}
          >
            <Globe className="w-5 h-5" />
            Global
          </button>
          <button
            onClick={() => setLocationMode('city')}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold transition-all ${
              locationMode === 'city'
                ? 'bg-[#FF2E97] text-white'
                : 'bg-gray-100 text-[#1a1a2e] hover:bg-gray-200'
            }`}
          >
            <MapPin className="w-5 h-5" />
            City Search
          </button>
        </div>

        {/* Near Me - Radius Selector */}
        {locationMode === 'nearby' && (
          <div className="mb-6">
            <label className="block font-bold text-[#666] mb-3">Search Radius</label>
            <div className="flex gap-2">
              {[25, 50, 100, 200].map(r => (
                <button
                  key={r}
                  onClick={() => setRadius(r)}
                  className={`px-4 py-2 rounded-lg font-bold border-2 border-[#1a1a2e] transition-all ${
                    radius === r
                      ? 'bg-[#B8FF00] text-[#1a1a2e]'
                      : 'bg-white text-[#1a1a2e]'
                  }`}
                >
                  {r} km
                </button>
              ))}
            </div>
          </div>
        )}

        {/* City Search */}
        {locationMode === 'city' && (
          <div className="mb-6">
            <label className="block font-bold text-[#666] mb-3">Search Location</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#666]" />
              <input
                type="text"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="Enter city, region, or country..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97]"
              />
            </div>
          </div>
        )}

        {/* More Filters Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 font-bold text-[#FF2E97] mb-4"
        >
          <SlidersHorizontal className="w-5 h-5" />
          {showFilters ? 'Hide' : 'Show'} Filters
          <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>

        {/* Additional Filters */}
        {showFilters && (
          <div className="border-t border-gray-200 pt-6 space-y-6">
            {/* Skill Filters */}
            <div>
              <label className="block font-bold text-[#666] mb-3">Filter by Skills</label>
              
              {/* Skill Type */}
              <div className="flex gap-2 mb-3">
                {(['teach', 'learn', 'both'] as SkillType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => setSkillType(type)}
                    className={`px-3 py-1 rounded-lg font-bold text-sm transition-all ${
                      skillType === type
                        ? 'bg-[#1a1a2e] text-white'
                        : 'bg-gray-100 text-[#1a1a2e]'
                    }`}
                  >
                    {type === 'teach' ? 'Can Teach' : type === 'learn' ? 'Wants to Learn' : 'Both'}
                  </button>
                ))}
              </div>

              {/* Skills Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowSkillsDropdown(!showSkillsDropdown)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl border-3 border-[#1a1a2e] bg-white text-left"
                >
                  <span className="font-medium">
                    {selectedSkills.length > 0 
                      ? `${selectedSkills.length} skill${selectedSkills.length > 1 ? 's' : ''} selected`
                      : 'Select skills...'}
                  </span>
                  <ChevronDown className={`w-5 h-5 transition-transform ${showSkillsDropdown ? 'rotate-180' : ''}`} />
                </button>

                {showSkillsDropdown && (
                  <div className="absolute z-10 w-full mt-2 bg-white border-3 border-[#1a1a2e] rounded-xl shadow-[6px_6px_0px_#1a1a2e] max-h-60 overflow-y-auto">
                    {skillCategories.map(category => {
                      const categorySkills = allSkills.filter(s => s.category === category)
                      if (categorySkills.length === 0) return null
                      
                      return (
                        <div key={category} className="p-3 border-b border-gray-100 last:border-b-0">
                          <p className="font-bold text-xs text-[#999] uppercase mb-2">{category}</p>
                          <div className="flex flex-wrap gap-2">
                            {categorySkills.map(skill => (
                              <button
                                key={skill.id}
                                onClick={() => toggleSkill(skill.name)}
                                className={`px-3 py-1 rounded-lg text-sm font-bold transition-all ${
                                  selectedSkills.includes(skill.name)
                                    ? 'bg-[#FF2E97] text-white'
                                    : 'bg-gray-100 text-[#1a1a2e]'
                                }`}
                              >
                                {skill.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {selectedSkills.length > 0 && (
                <button
                  onClick={() => setSelectedSkills([])}
                  className="mt-2 text-sm text-[#FF2E97] font-bold hover:underline"
                >
                  Clear selected skills
                </button>
              )}
            </div>

            {/* Sort By */}
            <div>
              <label className="block font-bold text-[#666] mb-3">Sort By</label>
              <div className="flex gap-2">
                {(['distance', 'matchScore', 'recent'] as SortBy[]).map(sort => (
                  <button
                    key={sort}
                    onClick={() => setSortBy(sort)}
                    className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                      sortBy === sort
                        ? 'bg-[#1a1a2e] text-white'
                        : 'bg-gray-100 text-[#1a1a2e]'
                    }`}
                  >
                    {sort === 'distance' ? 'Distance' : sort === 'matchScore' ? 'Match %' : 'Recent'}
                  </button>
                ))}
              </div>
            </div>

            {/* Clear All Filters */}
            <button
              onClick={clearFilters}
              className="text-[#FF2E97] font-bold hover:underline"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Results Count */}
        <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
          <span className="text-[#666]">
            Showing {users.length} of {total} results
          </span>
        </div>
      </div>

      {/* Users Grid */}
      {users.length === 0 ? (
        <div className="text-center py-16">
          <Sparkles className="w-16 h-16 mx-auto text-[#FF2E97] mb-4" />
          <h2 className="text-2xl font-black text-[#1a1a2e] mb-2">No Users Found</h2>
          <p className="text-[#666] mb-4">Try adjusting your filters to find more people!</p>
          <button
            onClick={clearFilters}
            className="px-6 py-3 bg-[#FF2E97] text-white rounded-xl font-bold"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map(user => (
              <div
                key={user.id}
                className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] overflow-hidden hover:shadow-[8px_8px_0px_#1a1a2e] transition-all"
              >
                {/* Avatar */}
                <div className="h-40 bg-gradient-to-br from-[#FF2E97] via-[#C8A2FF] to-[#00D4FF] flex items-center justify-center">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-3xl font-black text-[#1a1a2e] overflow-hidden shadow-lg">
                    {user.avatar?.startsWith('http') ? (
                      <img src={user.avatar} alt={user.name || ''} className="w-full h-full object-cover" />
                    ) : (
                      user.name?.charAt(0) || '?'
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-black text-[#1a1a2e]">{user.name}</h3>
                    {user.matchScore && (
                      <div className="flex items-center gap-1 bg-[#FFF0F5] px-2 py-1 rounded-full">
                        <Heart className="w-3 h-3 text-[#FF2E97] fill-[#FF2E97]" />
                        <span className="font-bold text-[#FF2E97] text-sm">{user.matchScore}%</span>
                      </div>
                    )}
                  </div>

                  {/* Location */}
                  {(user.city || user.distance !== undefined) && (
                    <div className="flex items-center gap-1 text-[#666] text-sm mb-3">
                      <MapPin className="w-4 h-4" />
                      <span>
                        {user.city}
                        {user.distance !== undefined && user.hasLocation && ` (${user.distance} km)`}
                      </span>
                    </div>
                  )}

                  {/* Bio */}
                  {user.bio && (
                    <p className="text-[#666] text-sm mb-3 line-clamp-2">{user.bio}</p>
                  )}

                  {/* Skills */}
                  <div className="space-y-2 mb-4">
                    {user.teachSkills && user.teachSkills.length > 0 && (
                      <div>
                        <p className="font-bold text-xs text-[#666] mb-1">Can Teach</p>
                        <div className="flex flex-wrap gap-1">
                          {user.teachSkills.slice(0, 3).map((ts: any) => (
                            <span key={ts.id} className="px-2 py-0.5 bg-[#00D4FF] text-white rounded-full text-xs font-bold">
                              {ts.skill.name}
                            </span>
                          ))}
                          {user.teachSkills.length > 3 && (
                            <span className="px-2 py-0.5 bg-gray-200 text-[#1a1a2e] rounded-full text-xs font-bold">
                              +{user.teachSkills.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    {user.learnSkills && user.learnSkills.length > 0 && (
                      <div>
                        <p className="font-bold text-xs text-[#666] mb-1">Wants to Learn</p>
                        <div className="flex flex-wrap gap-1">
                          {user.learnSkills.slice(0, 3).map((ls: any) => (
                            <span key={ls.id} className="px-2 py-0.5 bg-[#FF2E97] text-white rounded-full text-xs font-bold">
                              {ls.skill.name}
                            </span>
                          ))}
                          {user.learnSkills.length > 3 && (
                            <span className="px-2 py-0.5 bg-gray-200 text-[#1a1a2e] rounded-full text-xs font-bold">
                              +{user.learnSkills.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePass(user.id)}
                      className="flex-1 py-2 bg-gray-100 text-[#1a1a2e] rounded-xl font-bold text-sm hover:bg-gray-200 transition-all"
                    >
                      Skip
                    </button>
                    <button
                      onClick={() => handleLike(user)}
                      className="flex-1 py-2 bg-[#1a1a2e] text-white rounded-xl font-bold text-sm hover:bg-[#2a2a3e] transition-all flex items-center justify-center gap-1"
                    >
                      <Heart className="w-4 h-4" />
                      Like
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="flex justify-center mt-8">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="flex items-center gap-2 px-8 py-4 bg-[#FF2E97] text-white rounded-xl font-bold hover:bg-[#ff3fa8] transition-all"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Load More'
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
