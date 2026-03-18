Create following:

## Project Overview
**SkillSwap** is a skill-sharing platform where users can teach skills they know and learn skills they want to learn. The platform features skill matching, karma points, sessions, streaks, and rewards.

## Brand Identity

### Core Concept
- **Skill Exchange**: Trading knowledge and abilities between users
- **Mutual Growth**: Both parties benefit from the exchange
- **Community**: Building connections through shared learning
- **Playful & Accessible**: Learning should be fun and approachable

### Design Aesthetic
- **Style**: Y2K-inspired, playful, nostalgic, chunky
- **Vibe**: Friendly, energetic, approachable, modern-retro
- **Keywords**: Swap, exchange, connect, learn, teach, spark, magic

### Color Palette
- **Primary Pink**: `#FF2E97` (Hot pink - energetic, bold)
- **Primary Blue**: `#00D4FF` (Cyan - fresh, modern)
- **Accent Lime**: `#B8FF00` (Bright lime - playful, vibrant)
- **Accent Yellow**: `#FFE600` (Sun yellow - warm, optimistic)
- **Accent Lavender**: `#C8A2FF` (Soft purple - creative, dreamy)
- **Dark**: `#1a1a2e` (Deep navy - contrast, grounding)
- **Light**: `#FFF8F0` (Cream - warm background)

### Typography
- **Primary Font**: Bold, chunky sans-serif (e.g., Nunito, Quicksand, or similar rounded fonts)
- **Sizes**: Large, playful headings; readable body text
- **Style**: Slight letter spacing, modern feel

---

## Landing Page Requirements

### 1. WEB LANDING PAGE (Next.js / Tailwind CSS)

#### Hero Section
```
- Headline: "Swap Skills, Grow Together"
- Subheadline: "Teach what you know, learn what you love. Connect with people worldwide."
- CTA Buttons: "Get Started Free" (Primary) and "Watch Demo" (Secondary)
- Visual: Animated illustration of skill exchange (two people swapping icons/skills)
- Background: Cream (#FFF8F0) with subtle Y2K decorative elements (stars, squiggles, dots)
- Brand colors integrated naturally throughout
```

#### Features Section (3-4 cards with icons)
```
1. "Match & Connect"
   - Find people who want to learn what you teach
   - Smart matching based on skills
   - Icon: Interlocking hands or spark/star

2. "Earn Karma Points"
   - Get rewarded for helping others
   - Build your reputation
   - Icon: Star or coin

3. "Learn Live Sessions"
   - Schedule 1-on-1 video sessions
   - Learn at your own pace
   - Icon: Video camera or calendar

4. "Unlock Rewards"
   - Redeem karma for cool perks
   - Stay motivated with streaks
   - Icon: Trophy or gift
```

#### How It Works Section
```
Step 1: Create your profile (2-3 lines)
        → List skills you can teach and want to learn

Step 2: Discover matches (2-3 lines)
        → Swipe through potential skill partners

Step 3: Connect & schedule (2-3 lines)
        → Chat and book your first session

Step 4: Learn & earn (2-3 lines)
        → Grow together, earn rewards
```

#### Social Proof / Testimonials Section
```
- 3-4 user testimonials with avatars
- Stats: "10K+ users", "50K+ sessions", "1M+ skills swapped"
- Logo/integration partners (if any)
```

#### Trust / Safety Section
```
- Badges: Verified profiles, Secure messaging, Privacy protection
- Brief trust copy: "Your safety is our priority"
```

#### CTA Section
```
- Headline: "Ready to start swapping?"
- Subhead: "Join thousands of learners today"
- CTA: "Download Now" or "Sign Up Free"
- Email signup option
```

#### Footer
```
- Links: About, Blog, Careers, Help Center
- Social icons
- App store badges (iOS/Android)
- Legal: Privacy Policy, Terms of Service
- Copyright with year
```

#### Design Elements for Web
```
- Chunky borders (3-4px) on cards and buttons
- Subtle drop shadows (2-3px offset)
- Playful animations: hover effects, smooth transitions
- Decorative stars/sparkles scattered (subtle opacity)
- Sticker-style elements for emphasis
- Polaroid-style photo frames
- Dotted pattern backgrounds
- Colorful gradient accents
```

---

### 2. MOBILE LANDING PAGE (React Native / Expo)

#### Screen 1: Welcome / Splash Screen
```
- Logo centered with animated sparkles/stars
- App name: "SkillSwap" or "Seekho" (based on logo)
- Animated loading dots (Y2K style)
- Background: Cream (#FFF8F0) or soft gradient
- Duration: 2-3 seconds, then auto-navigate
```

#### Screen 2: Onboarding / Walkthrough (3-5 slides)

**Slide 1: Welcome**
```
- Headline: "Welcome to SkillSwap"
- Subtext: "Where skills meet opportunity"
- Illustration: Animated logo with sparkles
- Skip button (top right)
- Next arrow/button (bottom)
```

**Slide 2: Teach What You Know**
```
- Headline: "Share Your Skills"
- Subtext: "Turn your expertise into karma points"
- Visual: Icon showing person teaching (book, lightbulb, etc.)
- Features: Easy profile setup, skill tagging
```

**Slide 3: Learn What You Love**
```
- Headline: "Discover New Skills"
- Subtext: "Connect with experts worldwide"
- Visual: Icon showing person learning (magnifying glass, brain, etc.)
- Features: Swipe to discover, smart matching
```

**Slide 4: Grow Together**
```
- Headline: "Learn Live"
- Subtext: "1-on-1 video sessions with your match"
- Visual: Video call illustration
- Features: Schedule flexibility, real-time chat
```

**Slide 5: Rewards & Streaks**
```
- Headline: "Earn Rewards"
- Subtext: "Karma points, badges, and more"
- Visual: Trophy/star animation
- Features: Daily streaks, redeemable rewards
```

**Onboarding Navigation**:
```
- Pagination dots at bottom
- Previous/Next buttons
- "Get Started" on final slide
- Optional: Sign up with email, Google, Apple
```

#### Screen 3: Auth Screens (Login/Register)

**Login Screen**:
```
- Logo at top
- Email/username input field
- Password field with show/hide toggle
- "Forgot Password?" link
- "Login" button (chunky, primary color)
- "Don't have an account? Sign Up" link
- Social login buttons (Google, Apple) - optional
```

**Register Screen**:
```
- Logo at top
- Name field
- Email field
- Password field
- Confirm password field
- "Create Account" button
- "Already have an account? Login" link
- Terms of Service checkbox
```

#### Screen 4: Main App Post-Login
```
- Bottom tab navigation with icons (Discover, Matches, Sessions, Profile)
- Swipe card interface for finding matches
- User profile with karma points display
- Notification badges for new matches/messages
- Streak flame icon showing current streak
```

---

## Design Specifications

### Visual Design Elements

#### Buttons
```
Primary:
- Background: Gradient from #FF2E97 to #00D4FF
- Text: White, bold
- Border: 3px solid #1a1a2e
- Shadow: 4px 4px 0px #1a1a2e
- Hover: Translate Y -2px
- Active: Translate Y 0px, shadow 2px 2px 0px

Secondary:
- Background: White
- Text: #1a1a2e
- Border: 3px solid #1a1a2e
- Shadow: 4px 4px 0px #1a1a2e
```

#### Cards
```
- Background: White or cream (#FFF8F0)
- Border: 3px solid #1a1a2e
- Shadow: 4px 4px 0px #1a1a2e
- Rounded corners: 12-16px
- Sticker-style variations with colorful borders
```

#### Icons
```
- Style: Line icons with rounded edges
- Stroke width: 2-3px
- Color: Primary brand colors
- Size: 24-32px (standard), 48-64px (hero)
- Animated: Subtle hover animations (pulse, bounce, rotate)
```

#### Typography Scale
```
- H1: 32-48px (Hero headlines)
- H2: 24-32px (Section headers)
- H3: 20-24px (Card titles)
- Body: 16-18px (Standard text)
- Caption: 12-14px (Small text, labels)
- Font weight: Bold/Black for headings, Medium/Semibold for body
```

#### Spacing System
```
- Base unit: 8px
- Padding: 16px, 24px, 32px
- Margins: 16px, 24px, 32px, 48px, 64px
- Gaps: 8px, 12px, 16px, 24px
```

#### Responsive Breakpoints
```
Mobile: 320px - 479px
Large Mobile: 480px - 767px
Tablet: 768px - 1023px
Desktop: 1024px - 1279px
Large Desktop: 1280px+
```

---

## Animation Guidelines

### Web Animations (Framer Motion / CSS)
```
- Smooth transitions: 0.3s ease-out
- Hover effects: Scale 1.05, rotate 2-3 degrees
- Scroll animations: Fade in up, slide in from sides
- Loading animations: Pulsing dots, bouncing icons
- Hero animations: Entrance fade-in with stagger
- Button animations: Press effect (scale down 0.95)
```

### Mobile Animations (React Native Reanimated / Gesture Handler)
```
- Swipe cards: 1:1 gesture tracking, snap to boundary
- Page transitions: Card stack or slide
- Micro-interactions: Haptic feedback on actions
- Loading states: Skeleton screens, shimmer effects
- Tab transitions: Cross-fade or shared element transition
```

---

## Technical Implementation Notes

### Web Stack
```
- Framework: Next.js 14+ (App Router)
- Styling: Tailwind CSS
- Animations: Framer Motion
- Icons: Lucide React or Heroicons
- Fonts: Google Fonts (Nunito or Quicksand)
- Deployment: Vercel (recommended)
```

### Mobile Stack
```
- Framework: React Native (Expo)
- Navigation: React Navigation 6+
- Animations: Reanimated 3
- Icons: Ionicons or Expo Vector Icons
- State Management: Zustand or Redux Toolkit
- Storage: AsyncStorage or MMKV
- Build: EAS Build (Expo Application Services)
```

---

## Asset Requirements

### Images Needed
```
- Logo variations (SVG, PNG at multiple sizes)
- Hero illustrations (SVG or Lottie animations)
- Feature icons (PNG or SVG, multiple sizes)
- User avatars (placeholder images)
- Background patterns (dots, squiggles, shapes)
- Testimonial photos (placeholder stock or generated)
```

### Icon List
```
Core Icons:
- Sparkles/Star (Brand, Discovery)
- Heart (Matches, Likes)
- Calendar (Sessions)
- Trophy (Rewards)
- User/Person (Profile)
- Chat bubble (Messages)
- Map pin (Location)
- Video camera (Video calls)
- Coin/Karma (Points)
- Flame (Streak)
- Check mark (Verified, Success)
- X/Close (Dismiss)
- Plus/Add (Create)
- Search (Discover)
- Settings (Configuration)
- Bell (Notifications)
- Arrow left/right (Navigation)
```

---

## Success Metrics

### Key Performance Indicators (KPIs)
```
- Conversion rate: Sign-ups from landing page
- Time on page: Average session duration
- Bounce rate: Single-page exits
- CTA click-through rate: Button interactions
- Mobile app installs: Downloads from app stores
- User engagement: Onboarding completion rate
```

### Analytics Tracking
```
- Page views (unique/returning)
- Scroll depth (25%, 50%, 75%, 100%)
- Click tracking (buttons, links)
- Form submissions (sign-ups)
- Video/demos played
- A/B test variants (if applicable)
```

---

## Copy & Content

### Taglines
```
- Primary: "Swap Skills, Grow Together"
- Alternative 1: "Teach. Learn. Connect."
- Alternative 2: "Where Skills Meet Opportunity"
- Alternative 3: "Your Journey to Mastery Starts Here"
```

### Headlines
```
Hero: "Swap Skills, Grow Together"
Features: "Everything You Need to Learn and Earn"
How It Works: "Your Path to Skill Mastery"
CTA: "Ready to Start Swapping?"
```

### Microcopy
```
Buttons: "Get Started", "Sign Up Free", "Download App"
Links: "Learn More", "Watch Demo", "Contact Us"
Forms: "Enter your email", "Create password"
Errors: "Oops! Something went wrong", "Try again"
Success: "You're in!", "Welcome to SkillSwap"
```

---

## Accessibility Requirements

### WCAG 2.1 AA Compliance
```
- Color contrast: 4.5:1 minimum for text
- Alt text: All images and icons
- Keyboard navigation: Focus indicators
- Screen readers: ARIA labels and roles
- Touch targets: 44x44px minimum on mobile
- Reduced motion: Respect prefers-reduced-motion
```

### Internationalization
```
- Support for RTL languages (Arabic, Hebrew)
- Date/time localization
- Currency formatting for rewards
- Translation-ready (i18n framework)
```

---

## Deliverables Checklist

### Web Landing Page
```
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] All sections implemented
- [ ] Animations working smoothly
- [ ] Forms functional (with validation)
- [ ] SEO meta tags configured
- [ ] Open Graph images for social sharing
- [ ] Loading states and skeleton screens
- [ ] Error states and 404 page
- [ ] Performance optimized (Core Web Vitals)
- [ ] Accessibility audit passed
```

### Mobile Landing/Onboarding
```
- [ ] All screens implemented
- [ ] Smooth navigation transitions
- [ ] Gesture controls working
- [ ] Form validation
- [ ] Loading states
- [ ] Error handling
- [ ] Deep linking configured
- [ ] Push notification setup
- [ ] Analytics integration
- [ ] Performance optimized (60fps)
```

---

## Example Implementation Prompts

### For AI Coding Assistants

#### Claude / GPT-4 Code Generation
```
Create a complete landing page for SkillSwap using [framework].

Requirements:
- Y2K-inspired playful design with chunky borders
- Color palette: #FF2E97 (pink), #00D4FF (cyan), #B8FF00 (lime), #FFE600 (yellow), #1a1a2e (dark navy)
- Hero section with headline "Swap Skills, Grow Together"
- Features section with 4 cards (Match, Karma, Sessions, Rewards)
- How it works section with 4 steps
- Testimonials section with 3 reviews
- CTA section with "Get Started" button
- Footer with links and social icons
- Smooth animations on scroll
- Fully responsive design
- Accessible (WCAG 2.1 AA)
- Use [Tailwind CSS / styled-components / CSS modules]

Include:
- Component structure and file organization
- Responsive breakpoints handling
- Animation libraries integration
- Form validation
- Loading and error states
```

#### For Design Tools (Figma, Canva, etc.)
```
Design a Y2K-inspired landing page for SkillSwap.

Style Guide:
- Playful, chunky aesthetic with 3-4px borders
- Hot pink (#FF2E97), cyan (#00D4FF), lime green (#B8FF00), yellow (#FFE600), navy (#1a1a2e)
- Cream background (#FFF8F0)
- Bold, rounded sans-serif typography
- Sticker-style elements and polaroid frames
- Scattered decorative stars and squiggles
- 90s/2000s nostalgia with modern polish

Pages to include:
1. Desktop landing page (1920px width)
2. Mobile landing page (375px width)
3. Mobile onboarding screens (3-5 slides)
4. Login/Register mobile screens

Sections:
- Hero with animated illustration
- Feature cards (4)
- How it works (4 steps)
- Testimonials (3)
- Final CTA
- Footer

Deliverables:
- All components in Figma
- Style guide/brand kit
- Icon library
- Export assets (PNG, SVG)
- Design specs for developers
```

---

*Created for SkillSwap - A skill-sharing platform where knowledge meets connection.*
