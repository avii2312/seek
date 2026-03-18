export interface Skill {
  id: string;
  name: string;
  category: string;
  createdAt: string;
}

export interface TeachSkill {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  userId: string;
  skillId: string;
  skill: Skill;
  createdAt: string;
}

export interface LearnSkill {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  userId: string;
  skillId: string;
  skill: Skill;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
  bio: string | null;
  karmaPoints: number;
  sessionsCompleted: number;
  dayStreak: number;
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  country: string | null;
  locationUpdatedAt: string | null;
  isOnline: boolean;
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
  teachSkills?: TeachSkill[];
  learnSkills?: LearnSkill[];
}

export interface UserWithDistance extends User {
  distance: number;
  matchScore: number;
}

export interface Match {
  id: string;
  likerId: string;
  likeeId: string;
  isMutual: boolean;
  createdAt: string;
}

export interface Session {
  id: string;
  skillTaught: string;
  skillLearned: string;
  date: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  karmaEarned: number;
  teacherId: string;
  learnerId: string;
  meetLink: string | null;
  meetEventId: string | null;
  createdAt: string;
  updatedAt: string;
  teacher?: User;
  learner?: User;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RewardClaim {
  id: string;
  userId: string;
  rewardId: string;
  claimedAt: string;
}
