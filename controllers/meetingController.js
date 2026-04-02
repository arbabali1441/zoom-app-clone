import Meeting from '../models/Meeting.js';
import { v4 } from 'uuid';

// @desc    Create a new meeting
// @route   POST /api/meetings
export const createMeeting = async (req, res) => {
  try {
    const { title, description, scheduledFor } = req.body;

    const meeting = await Meeting.create({
      meetingId: v4(),
      title: title || `Meeting - ${new Date().toLocaleString()}`,
      description,
      host: req.user.id,
      scheduledFor: scheduledFor ? new Date(scheduledFor) : new Date(),
      status: 'scheduled'
    });

    res.status(201).json({
      success: true,
      meeting
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all meetings for logged in user
// @route   GET /api/meetings
export const getMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({
      $or: [{ host: req.user.id }, { 'participants.userId': req.user.id }]
    }).populate('host', 'displayName email avatar');

    res.status(200).json({
      success: true,
      count: meetings.length,
      meetings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single meeting
// @route   GET /api/meetings/:meetingId
export const getMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ meetingId: req.params.meetingId })
      .populate('host', 'displayName email avatar')
      .populate('participants.userId', 'displayName email avatar');

    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting not found' });
    }

    res.status(200).json({
      success: true,
      meeting
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Start a meeting
// @route   PUT /api/meetings/:meetingId/start
export const startMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOneAndUpdate(
      { meetingId: req.params.meetingId },
      { status: 'ongoing', startedAt: new Date() },
      { new: true }
    );

    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting not found' });
    }

    res.status(200).json({
      success: true,
      meeting
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    End a meeting
// @route   PUT /api/meetings/:meetingId/end
export const endMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOneAndUpdate(
      { meetingId: req.params.meetingId },
      { status: 'ended', endedAt: new Date() },
      { new: true }
    );

    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting not found' });
    }

    res.status(200).json({
      success: true,
      meeting
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Lock/Unlock meeting
// @route   PUT /api/meetings/:meetingId/lock
export const toggleLockMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ meetingId: req.params.meetingId });
    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting not found' });
    }

    meeting.isLocked = !meeting.isLocked;
    await meeting.save();

    res.status(200).json({
      success: true,
      meeting
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add participant to meeting
// @route   POST /api/meetings/:meetingId/participants
export const addParticipant = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ meetingId: req.params.meetingId });
    if (!meeting) {
      return res.status(404).json({ success: false, message: 'Meeting not found' });
    }

    const participantExists = meeting.participants.find(p => p.userId.toString() === req.user.id);
    if (!participantExists) {
      meeting.participants.push({
        userId: req.user.id,
        joinedAt: new Date()
      });
      await meeting.save();
    }

    res.status(200).json({
      success: true,
      meeting
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
