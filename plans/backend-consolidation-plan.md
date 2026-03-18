# SkillSwap Backend Consolidation Plan

## Executive Summary

This document outlines the plan to consolidate the dual backend architecture in the SkillSwap application into a single, unified backend using Next.js API routes.

---

## Current Architecture Analysis

### Backend 1: Next.js API Routes (`src/app/api/`)
- **Database**: SQLite via Prisma (`prisma/schema.prisma`)
- **Authentication**: JWT with bcrypt password hashing
- **API Routes**:
  - `auth/` - login, logout, me, refresh, register
  - `users/` - user CRUD, location updates
  - `skills/` - skill management
  - `sessions/` - session CRUD
  - `matches/` - user matching
  - `conversations/` - chat conversations
  - `messages/` - chat messages
  - `rewards/` - rewards system
  - `discover/` - user discovery
  - `seed/` - database seeding
- **Features**:
  - Zod validation
  - Push notifications (FCM)
  - Google Meet integration
- **Port**: 3000

### Backend 2: Express Server (`server/src/`)
- **Database**: MySQL via Prisma (`server/prisma/schema.prisma`)
- **Authentication**: JWT with bcrypt password hashing
- **API Routes**:
  - `auth/` - login, logout, me, refresh, register
  - `users/` - user CRUD
  - `user-skills/` - user skills management
  - `skills/` - skill management
  - `discover/` - user discovery with location
  - `matches/` - user matching
  - `sessions/` - session CRUD
  - `rewards/` - rewards system
  - `conversations/` - chat conversations
- **Features**:
  - Socket.io for real-time messaging
  - Jitsi Meet integration for video calls
  - Online user tracking
  - Typing indicators
- **Port**: 3001

### Key Differences

| Feature | Next.js | Express |
|---------|---------|---------|
| Database | SQLite | MySQL |
| Real-time | Separate socket server | Integrated Socket.io |
| Video Calls | Google Meet | Jitsi Meet |
| Validation | Zod | Manual |
| Discover | Basic | Advanced location-based |
| User Skills | Inline with users | Dedicated route |

---

## Consolidation Strategy

### Recommended Approach: Migrate to Next.js API Routes

**Rationale**:
1. **Unified codebase** - Single backend to maintain
2. **Serverless-ready** - Deploys easily on Vercel
3. **Type safety** - Shared types between frontend and backend
4. **API routes** - Built-in route handlers
5. **Better DX** - Hot reload, easier debugging

### Implementation Steps

#### Phase 1: Database Consolidation
1. Choose MySQL as the primary database (production-ready)
2. Merge Prisma schemas (add missing models to main schema)
3. Update main `prisma/schema.prisma` to include:
   - All models from server schema
   - SessionReview model (new)
   - User average rating field
4. Migrate database from SQLite to MySQL

#### Phase 2: Merge API Routes
1. **Authentication**:
   - Keep Next.js implementation (more complete)
   - Add skill creation from Express registration

2. **Users**:
   - Keep Next.js implementation
   - Add user skills management from Express

3. **Skills**:
   - Keep Next.js implementation

4. **Sessions**:
   - Merge implementations
   - Add Jitsi Meet support from Express
   - Add SessionReview endpoints

5. **Matches**:
   - Keep Next.js implementation

6. **Conversations & Messages**:
   - Merge implementations
   - Add Socket.io integration

7. **Rewards**:
   - Keep Next.js implementation

8. **Discover**:
   - Add advanced location-based discovery from Express

#### Phase 3: Real-time Features (Socket.io)
1. Create custom Next.js server or use separate process
2. Integrate Socket.io handlers:
   - Online/offline status
   - Message sending
   - Typing indicators
   - Read receipts
   - Match notifications

#### Phase 4: Session Ratings/Reviews (New Feature)
1. Add `SessionReview` model to Prisma schema
2. Create API endpoints:
   - `POST /api/sessions/[id]/reviews` - Create review
   - `GET /api/sessions/[id]/reviews` - Get session reviews
   - `GET /api/users/[id]/reviews` - Get user reviews
3. Update session status flow:
   - Add `RATING_PENDING` status
   - Auto-transition after completion
4. Calculate average ratings for users

#### Phase 5: Deep Linking Support
1. Update mobile app configuration:
   - Change scheme from `skillswap` to `seekho`
   - Add deep link handlers in Expo Router
2. Create API endpoints for deep link verification
3. Add universal links support

---

## Prisma Schema Changes

### New Models to Add

```prisma
// Session Review Model (NEW)
model SessionReview {
  id          String   @id @default(cuid())
  sessionId   String
  reviewerId  String
  revieweeId  String
  rating      Int      // 1-5 stars
  reviewText  String?  // Optional text review
  teacherRating Int?   // Rating for teacher role
  learnerRating Int?   // Rating for learner role
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  session     Session  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  reviewer    User     @relation("Reviewer", fields: [reviewerId], references: [id])
  reviewee    User     @relation("Reviewee", fields: [revieweeId], references: [id])

  @@unique([sessionId, reviewerId])  // One review per session per user
  @@index([sessionId])
  @@index([revieweeId])
}

// User Average Rating (on User model - NEW FIELD)
model User {
  // ... existing fields ...
  averageRating   Float?  @default(0)   // NEW: Average of received ratings
  totalReviews    Int     @default(0)    // NEW: Total review count
}
```

### Updated Session Status Enum

```prisma
// Update Session status field to include RATING_PENDING
// PENDING, CONFIRMED, IN_PROGRESS, COMPLETED, RATING_PENDING, CANCELLED
```

---

## API Endpoint Changes

### New Session Review Endpoints

```
POST   /api/sessions/[id]/reviews      - Create a review for a session
GET    /api/sessions/[id]/reviews       - Get all reviews for a session
GET    /api/users/[id]/reviews          - Get reviews received by a user
GET    /api/users/[id]/average-rating   - Get user's average rating
```

### Deep Link Routes

```
seekho://chat/{id}          - Open specific conversation
seekho://profile/{id}       - Open user profile
seekho://session/{id}       - Open session details
seekho://matches            - Open matches list
seekho://discover           - Open discover page
```

---

## Migration Steps

### Step 1: Update Prisma Schema
- Add SessionReview model
- Add averageRating and totalReviews to User
- Add RATING_PENDING to Session status
- Sync schemas between both projects

### Step 2: Create Session Review API
- Create `src/app/api/sessions/[id]/reviews/route.ts`
- Implement CRUD operations
- Add rating calculation logic
- Update session status on review submission

### Step 3: Consolidate Routes
1. Copy user-skills logic to Next.js
2. Copy discover location logic to Next.js
3. Merge session route features
4. Add Jitsi Meet support to sessions

### Step 4: Add Socket.io Support
- Create custom server or use Next.js middleware
- Move socket handlers from Express to unified location
- Update CORS configuration

### Step 5: Configure Deep Linking
1. Update `skillswap-mobile/app.json`:
   - Change `scheme` to `seekho`
2. Update mobile app routing:
   - Add dynamic route handlers for deep links
   - Handle URL parsing and navigation

---

## Files to Modify

### Prisma Schema
- `prisma/schema.prisma` - Add SessionReview model

### API Routes (New)
- `src/app/api/sessions/[id]/reviews/route.ts`
- `src/app/api/users/[id]/reviews/route.ts`
- `src/app/api/users/[id]/average-rating/route.ts`

### API Routes (Modified)
- `src/app/api/sessions/route.ts` - Add review logic, Jitsi Meet
- `src/app/api/users/route.ts` - Add skills management
- `src/app/api/discover/route.ts` - Add location features

### Mobile App
- `skillswap-mobile/app.json` - Update scheme
- `skillswap-mobile/app/_layout.tsx` - Add deep link handling
- Add deep link route handlers

### Express Server (Deprecation)
- Mark `server/` directory as deprecated
- Update documentation to point to Next.js API

---

## Rollout Plan

### Phase 1 (Database & Reviews)
1. Update Prisma schema
2. Create review API endpoints
3. Test review functionality

### Phase 2 (Route Consolidation)
1. Merge user-skills routes
2. Merge discover routes
3. Add video call support

### Phase 3 (Real-time)
1. Add Socket.io integration
2. Test real-time messaging

### Phase 4 (Deep Linking)
1. Update mobile app configuration
2. Test deep links
3. Document link formats

---

## Backward Compatibility

- Keep Express server running during transition
- Use feature flags for new functionality
- Gradually migrate clients to new endpoints
- Deprecate old endpoints with 410 Gone responses

---

## Testing Checklist

- [ ] Session review creation works
- [ ] Average ratings calculate correctly
- [ ] Session status transitions properly
- [ ] Deep links open correct screens
- [ ] Real-time messaging functional
- [ ] Video call links generate correctly
- [ ] User discovery with location works
- [ ] All existing features still function

---

## Timeline

| Phase | Description | Duration |
|-------|-------------|----------|
| 1 | Database & Reviews | 1-2 days |
| 2 | Route Consolidation | 2-3 days |
| 3 | Real-time (Socket.io) | 1-2 days |
| 4 | Deep Linking | 1 day |
| 5 | Testing & Bug fixes | 2-3 days |

**Total Estimated Time**: 7-10 days
