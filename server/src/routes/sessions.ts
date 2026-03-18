import { Router, Request, Response } from 'express';
import { db } from '../lib/db';
import { requireAuth, optionalAuth } from '../middleware/auth';

const router = Router();

// ============================================================================
// JITSI MEET INTEGRATION
// ============================================================================
// 
// Jitsi Meet is a free, open-source video conferencing platform.
// No API keys or setup required!
// 
// Features:
// - HD video/audio
// - Screen sharing
// - Chat during calls
// - No installation required (runs in browser)
// - End-to-end encryption
// 
// Usage: Just open https://meet.jit.si/{room-name} in a browser
// ============================================================================

// Helper function to generate Jitsi Meet link
function generateJitsiLink(sessionId: string): string {
  // Jitsi room names should be URL-safe and memorable
  // We'll use the session ID plus a readable suffix
  const cleanId = sessionId.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const timestamp = Date.now().toString(36);
  return `https://meet.jit.si/skill-swap-${cleanId}-${timestamp}`;
}

// GET /api/sessions
router.get('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const userId = (req.query.userId as string) || req.userId;

    let sessions;
    if (userId) {
      sessions = await db.session.findMany({
        where: {
          OR: [{ teacherId: userId }, { learnerId: userId }],
        },
        include: { teacher: true, learner: true },
        orderBy: { date: 'desc' },
      });
    } else {
      sessions = await db.session.findMany({
        include: { teacher: true, learner: true },
        orderBy: { date: 'desc' },
      });
    }

    // Strip passwords from teacher/learner objects
    const sanitized = sessions.map(({ teacher, learner, ...s }: any) => ({
      ...s,
      teacher: (() => { const { password, ...t } = teacher; return t; })(),
      learner: (() => { const { password, ...l } = learner; return l; })(),
    }));

    res.json(sanitized);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// POST /api/sessions
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { skillTaught, skillLearned, date, duration, teacherId, learnerId, generateMeet } = req.body;

    // Create session first to get the ID
    const session = await db.session.create({
      data: {
        skillTaught,
        skillLearned,
        date: new Date(date),
        duration,
        teacherId,
        learnerId,
      },
      include: { teacher: true, learner: true },
    });

    // Generate Jitsi Meet link if requested
    let meetLink: string | null = null;
    if (generateMeet) {
      meetLink = generateJitsiLink(session.id);
      await db.session.update({
        where: { id: session.id },
        data: { meetLink },
      });
    }

    // Return updated session
    const updatedSession = await db.session.findUnique({
      where: { id: session.id },
      include: { teacher: true, learner: true },
    });

    res.status(201).json(updatedSession);
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// PUT /api/sessions
router.put('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id, status, karmaEarned, generateMeetLink: shouldGenerateMeet } = req.body;

    let updateData: any = { status };
    if (karmaEarned !== undefined) updateData.karmaEarned = karmaEarned;

    // Generate Jitsi link if requested
    if (shouldGenerateMeet && status === 'scheduled') {
      updateData.meetLink = generateJitsiLink(id);
    }

    const session = await db.session.update({
      where: { id },
      data: updateData,
      include: { teacher: true, learner: true },
    });

    res.json(session);
  } catch (error) {
    console.error('Error updating session:', error);
    res.status(500).json({ error: 'Failed to update session' });
  }
});

// POST /api/sessions/:id/generate-meet
router.post('/:id/generate-meet', requireAuth, async (req: Request, res: Response) => {
  try {
    const sessionId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const session = await db.session.findUnique({ where: { id: sessionId } });
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }

    // Generate Jitsi Meet link
    const meetLink = generateJitsiLink(sessionId);

    const updatedSession = await db.session.update({
      where: { id: sessionId },
      data: { meetLink },
      include: { teacher: true, learner: true },
    });

    res.json(updatedSession);
  } catch (error) {
    console.error('Error generating meet link:', error);
    res.status(500).json({ error: 'Failed to generate meet link' });
  }
});

// GET /api/sessions/meet-setup - Get setup instructions
router.get('/meet-setup', (req: Request, res: Response) => {
  res.json({
    message: 'Video Conferencing Setup',
    provider: 'Jitsi Meet',
    status: 'Active (Free)',
    features: [
      'HD Video Calls',
      'Screen Sharing',
      'In-call Chat',
      'No Installation Required',
      'End-to-end Encryption',
      'Free Forever'
    ],
    usage: {
      step1: 'Schedule a session',
      step2: 'Click "Generate Video Link"',
      step3: 'Share the link with your learning partner',
      step4: 'Both users click the link to join the call'
    },
    technical: {
      baseUrl: 'https://meet.jit.si',
      roomFormat: 'skill-swap-{sessionId}-{timestamp}',
      noApiKeyRequired: true
    }
  });
});

export default router;
