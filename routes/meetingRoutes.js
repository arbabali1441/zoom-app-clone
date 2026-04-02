import express from 'express';
import {
  createMeeting,
  getMeetings,
  getMeeting,
  startMeeting,
  endMeeting,
  toggleLockMeeting,
  addParticipant
} from '../controllers/meetingController.js';
import protect from '../middleware/auth.js';

const router = express.Router();

// All meeting routes require authentication
router.use(protect);

router.post('/', createMeeting);
router.get('/', getMeetings);
router.get('/:meetingId', getMeeting);
router.put('/:meetingId/start', startMeeting);
router.put('/:meetingId/end', endMeeting);
router.put('/:meetingId/lock', toggleLockMeeting);
router.post('/:meetingId/participants', addParticipant);

export default router;
