'use client'

import { useState, useEffect, useRef } from 'react'
import {
  Sparkles, Star, Award, Flame, MapPin,
  Edit3, Save, X, Calendar, Heart, Plus, Upload
} from 'lucide-react'
import * as api from '@/lib/api'
import { useAuth } from '@/lib/auth-context'

export default function ProfilePage() {
  const { user, updateUser: updateAuthUser } = useAuth()
  const [skills, setSkills] = useState<api.Skill[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    name: '',
    bio: '',
    city: '',
    country: '',
    avatar: ''
  })
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [showAddSkillModal, setShowAddSkillModal] = useState(false)
  const [newSkillName, setNewSkillName] = useState('')
  const [newSkillCategory, setNewSkillCategory] = useState('Other')

  // Skill selection for editing
  const [selectedTeachSkills, setSelectedTeachSkills] = useState<string[]>([])
  const [selectedLearnSkills, setSelectedLearnSkills] = useState<string[]>([])

  useEffect(() => {
    if (user) {
      setEditData({
        name: user.name || '',
        bio: user.bio || '',
        city: user.city || '',
        country: user.country || '',
        avatar: user.avatar || ''
      })
      setSelectedTeachSkills(api.getTeachSkills(user))
      setSelectedLearnSkills(api.getLearnSkills(user))
    }
    loadSkills()
  }, [user])

  const loadSkills = async () => {
    try {
      const skillsData = await api.getSkills()
      setSkills(skillsData)
    } catch (error) {
      console.error('Error loading skills:', error)
    } finally {
      setLoading(false)
    }
  }

  const showNotification = (message: string) => {
    setToastMessage(message)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = async () => {
    try {
      if (user) {
        // Update profile data
        const updatedProfile = await api.updateUser(user.id, {
          ...editData,
          avatar: avatarPreview || editData.avatar
        })

        // Update skills
        const teachSkillsData = selectedTeachSkills.map(name => {
          const skill = skills.find(s => s.name === name)
          return { name, category: skill?.category || 'Other', level: 'Beginner' as const }
        })

        const learnSkillsData = selectedLearnSkills.map(name => {
          const skill = skills.find(s => s.name === name)
          return { name, category: skill?.category || 'Other', level: 'Beginner' as const }
        })

        await api.updateUserSkills({
          teachSkills: teachSkillsData,
          learnSkills: learnSkillsData
        })

        // Update auth user with fresh data
        const freshUser = await api.getCurrentUser()
        updateAuthUser(freshUser)

        showNotification("Profile updated successfully!")
        setIsEditing(false)
        setAvatarFile(null)
        setAvatarPreview(null)
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      showNotification("Failed to update profile")
    }
  }

  const toggleSkill = (skillId: string, type: 'teach' | 'learn') => {
    if (type === 'teach') {
      setSelectedTeachSkills(prev =>
        prev.includes(skillId) ? prev.filter(s => s !== skillId) : [...prev, skillId]
      )
    } else {
      setSelectedLearnSkills(prev =>
        prev.includes(skillId) ? prev.filter(s => s !== skillId) : [...prev, skillId]
      )
    }
  }

  const handleCancelEdit = () => {
    if (user) {
      setEditData({
        name: user.name || '',
        bio: user.bio || '',
        city: user.city || '',
        country: user.country || '',
        avatar: user.avatar || ''
      })
      setSelectedTeachSkills(api.getTeachSkills(user))
      setSelectedLearnSkills(api.getLearnSkills(user))
    }
    setIsEditing(false)
    setAvatarFile(null)
    setAvatarPreview(null)
  }

  const addNewSkill = async () => {
    if (!newSkillName.trim()) {
      showNotification('Please enter a skill name')
      return
    }

    try {
      await api.createSkill({
        name: newSkillName.trim(),
        category: newSkillCategory
      })

      // Reload skills
      const skillsData = await api.getSkills()
      setSkills(skillsData)

      // Select the new skill in the current tab
      if (selectedTeachSkills.length > 0 || selectedLearnSkills.length > 0) {
        if (selectedTeachSkills.length > 0) {
          setSelectedTeachSkills(prev => [...prev, newSkillName.trim()])
        } else {
          setSelectedLearnSkills(prev => [...prev, newSkillName.trim()])
        }
      }

      setShowAddSkillModal(false)
      setNewSkillName('')
      showNotification(`Skill "${newSkillName.trim()}" added successfully!`)
    } catch (error: any) {
      if (error.message?.includes('already exists') || error.message?.includes('Unique constraint')) {
        // Skill exists, select it
        const existingSkill = skills.find(s => s.name.toLowerCase() === newSkillName.trim().toLowerCase())
        if (existingSkill) {
          if (selectedTeachSkills.length > 0) {
            setSelectedTeachSkills(prev => [...prev, existingSkill.name])
          } else {
            setSelectedLearnSkills(prev => [...prev, existingSkill.name])
          }
        }
        setShowAddSkillModal(false)
        setNewSkillName('')
      } else {
        showNotification('Failed to create skill')
      }
    }
  }

  const skillCategories = [...new Set(skills.map(s => s.category))]

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#FF2E97] border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 bg-white border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] px-6 py-4 rounded-xl flex items-center gap-3 animate-fade-in-up">
          <span className="text-[#B8FF00] text-xl">✓</span>
          <span className="font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Add Skill Modal */}
      {showAddSkillModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-[#1a1a2e]">Add New Skill</h3>
              <button
                onClick={() => setShowAddSkillModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#666] mb-2">
                  Skill Name
                </label>
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="e.g., Python Programming"
                  className="w-full p-4 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#666] mb-2">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Programming', 'Language', 'Music', 'Art', 'Business', 'Other'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setNewSkillCategory(cat)}
                      className={`px-4 py-2 rounded-full text-sm font-bold border-2 border-[#1a1a2e] transition-all ${
                        newSkillCategory === cat
                          ? 'bg-[#FF2E97] text-white'
                          : 'bg-white text-[#1a1a2e]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddSkillModal(false)}
                className="flex-1 py-3 bg-gray-100 text-[#1a1a2e] rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                onClick={addNewSkill}
                className="flex-1 py-3 bg-[#B8FF00] text-[#1a1a2e] rounded-xl font-bold"
              >
                Add Skill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Header */}
      <div className="bg-gradient-to-r from-[#FF2E97] via-[#C8A2FF] to-[#00D4FF] rounded-3xl p-8 mb-8">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-4xl font-black text-[#1a1a2e] overflow-hidden">
              {avatarPreview || user.avatar?.startsWith('http') ? (
                <img
                  src={avatarPreview || user.avatar || ''}
                  alt={user.name || ''}
                  className="w-full h-full object-cover"
                />
              ) : (
                user.name?.charAt(0) || '?'
              )}
            </div>
            {isEditing && (
              <label className="absolute bottom-0 right-0 w-8 h-8 bg-[#B8FF00] rounded-full flex items-center justify-center cursor-pointer border-2 border-white">
                <Upload className="w-4 h-4 text-[#1a1a2e]" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.name}
                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    className="text-3xl font-black text-white bg-transparent border-b-2 border-white/50 focus:outline-none focus:border-white pb-1"
                  />
                ) : (
                  <h1 className="text-3xl font-black text-white">{user.name}</h1>
                )}
                {user.city && (
                  <div className="flex items-center gap-1 text-white/90 mt-1">
                    <MapPin className="w-4 h-4" />
                    <span>{user.city}</span>
                  </div>
                )}
              </div>
              {isEditing ? (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancelEdit}
                    className="flex items-center gap-2 px-4 py-2 bg-white text-[#1a1a2e] rounded-xl font-bold"
                  >
                    <X className="w-5 h-5" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-4 py-2 bg-[#B8FF00] text-[#1a1a2e] rounded-xl font-bold"
                  >
                    <Save className="w-5 h-5" />
                    Save
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-[#1a1a2e] rounded-xl font-bold"
                >
                  <Edit3 className="w-5 h-5" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mt-8">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <Sparkles className="w-6 h-6 mx-auto mb-1" />
            <div className="text-2xl font-black text-white">{user.karmaPoints || 0}</div>
            <div className="text-xs font-medium text-white/80">Karma Points</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <Calendar className="w-6 h-6 mx-auto mb-1" />
            <div className="text-2xl font-black text-white">{user.sessionsCompleted || 0}</div>
            <div className="text-xs font-medium text-white/80">Sessions</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <Flame className="w-6 h-6 mx-auto mb-1" />
            <div className="text-2xl font-black text-white">{user.dayStreak || 0}</div>
            <div className="text-xs font-medium text-white/80">Day Streak</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <Heart className="w-6 h-6 mx-auto mb-1" />
            <div className="text-2xl font-black text-white">{user.teachSkills?.length || 0}</div>
            <div className="text-xs font-medium text-white/80">Skills</div>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6 mb-8">
        <h2 className="text-xl font-black text-[#1a1a2e] mb-4">About</h2>
        {isEditing ? (
          <textarea
            value={editData.bio}
            onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
            placeholder="Tell us about yourself..."
            className="w-full p-4 rounded-xl border-3 border-[#1a1a2e] font-medium focus:outline-none focus:ring-2 focus:ring-[#FF2E97] focus:border-transparent transition-all"
            rows={4}
          />
        ) : (
          <p className="text-[#666]">
            {user.bio || 'No bio added yet. Click Edit Profile to add one!'}
          </p>
        )}
      </div>

      {/* Skills */}
      <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-[#1a1a2e]">Skills</h2>
          {isEditing && (
            <button
              onClick={() => setShowAddSkillModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#FFF8F0] text-[#FF2E97] rounded-xl font-bold text-sm"
            >
              <Plus className="w-4 h-4" />
              Add New
            </button>
          )}
        </div>

        {/* Edit Mode Skills Selection */}
        {isEditing ? (
          <div className="space-y-6">
            {skillCategories.map(category => {
              const categorySkills = skills.filter(s => s.category === category)
              if (categorySkills.length === 0) return null

              return (
                <div key={category}>
                  <p className="font-bold text-sm text-[#666] mb-3 flex items-center gap-2">
                    <span className="w-3 h-3 bg-[#00D4FF] rounded-full"></span>
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {categorySkills.map(skill => (
                      <button
                        key={skill.id}
                        onClick={() => toggleSkill(skill.name, 'teach')}
                        className={`px-4 py-2 rounded-full text-sm font-bold border-2 border-[#1a1a2e] transition-all ${
                          selectedTeachSkills.includes(skill.name)
                            ? 'bg-[#00D4FF] text-white'
                            : 'bg-white text-[#1a1a2e]'
                        }`}
                      >
                        {skill.name}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}

            <div className="border-t border-gray-200 pt-6">
              <p className="font-bold text-sm text-[#666] mb-3 flex items-center gap-2">
                <span className="w-3 h-3 bg-[#FF2E97] rounded-full"></span>
                Skills I Want to Learn
              </p>
              {skillCategories.map(category => {
                const categorySkills = skills.filter(s => s.category === category)
                if (categorySkills.length === 0) return null

                return (
                  <div key={category} className="mb-4">
                    <p className="font-medium text-xs text-[#999] mb-2">{category}</p>
                    <div className="flex flex-wrap gap-2">
                      {categorySkills.map(skill => (
                        <button
                          key={skill.id}
                          onClick={() => toggleSkill(skill.name, 'learn')}
                          className={`px-4 py-2 rounded-full text-sm font-bold border-2 border-[#1a1a2e] transition-all ${
                            selectedLearnSkills.includes(skill.name)
                              ? 'bg-[#FF2E97] text-white'
                              : 'bg-white text-[#1a1a2e]'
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
          </div>
        ) : (
          <div className="space-y-6">
            {user.teachSkills && user.teachSkills.length > 0 && (
              <div>
                <p className="font-bold text-sm text-[#666] mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 bg-[#00D4FF] rounded-full"></span>
                  Skills I Can Teach
                </p>
                <div className="flex flex-wrap gap-2">
                  {user.teachSkills.map((ts: any) => (
                    <span
                      key={ts.id}
                      className="px-4 py-2 bg-[#00D4FF] text-white rounded-full text-sm font-bold"
                    >
                      {ts.skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {user.learnSkills && user.learnSkills.length > 0 && (
              <div>
                <p className="font-bold text-sm text-[#666] mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 bg-[#FF2E97] rounded-full"></span>
                  Skills I Want to Learn
                </p>
                <div className="flex flex-wrap gap-2">
                  {user.learnSkills.map((ls: any) => (
                    <span
                      key={ls.id}
                      className="px-4 py-2 bg-[#FF2E97] text-white rounded-full text-sm font-bold"
                    >
                      {ls.skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(!user.teachSkills || user.teachSkills.length === 0) &&
             (!user.learnSkills || user.learnSkills.length === 0) && (
              <p className="text-[#666] text-center py-4">
                No skills added yet. Click Edit Profile to add your skills!
              </p>
            )}
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="bg-white rounded-2xl border-3 border-[#1a1a2e] shadow-[6px_6px_0px_#1a1a2e] p-6">
        <h2 className="text-xl font-black text-[#1a1a2e] mb-6">Achievements</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[#FFF8F0] rounded-xl p-4 text-center">
            <Star className="w-8 h-8 mx-auto mb-2 text-[#FF2E97]" />
            <div className="font-bold text-[#1a1a2e]">Newcomer</div>
            <div className="text-xs text-[#666]">Joined Seekho</div>
          </div>
          <div className="bg-[#FFF8F0] rounded-xl p-4 text-center opacity-50">
            <Award className="w-8 h-8 mx-auto mb-2 text-[#B8FF00]" />
            <div className="font-bold text-[#1a1a2e]">First Session</div>
            <div className="text-xs text-[#666]">Complete a session</div>
          </div>
          <div className="bg-[#FFF8F0] rounded-xl p-4 text-center opacity-50">
            <Flame className="w-8 h-8 mx-auto mb-2 text-[#FF6B35]" />
            <div className="font-bold text-[#1a1a2e]">On Fire</div>
            <div className="text-xs text-[#666]">7 day streak</div>
          </div>
        </div>
      </div>
    </div>
  )
}
