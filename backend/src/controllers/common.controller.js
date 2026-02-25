// backend/src/controllers/common.controller.js
const Notice = require('../models/Notice');
const Event = require('../models/Event');
const Poll = require('../models/Poll');

// @desc    Get homepage notices
// @route   GET /api/notices
// @access  Public
exports.getNotices = async (req, res) => {
  try {
    const notices = await Notice.find({ isActive: true })
      .sort('-createdAt')
      .limit(5)
      .populate('createdBy', 'name')
      .select('title content category createdAt isImportant');

    res.json({
      success: true,
      notices
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get events preview
// @route   GET /api/events/preview
// @access  Public
exports.getEventsPreview = async (req, res) => {
  try {
    const events = await Event.find({
      isActive: true,
      startDate: { $gte: new Date() }
    })
      .sort('startDate')
      .limit(4)
      .select('title description startDate venue type image');

    res.json({
      success: true,
      events
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get campus highlights
// @route   GET /api/highlights
// @access  Public
exports.getCampusHighlights = async (req, res) => {
  try {
    const highlights = [
      {
        title: 'Smart Classrooms',
        description: 'All classrooms equipped with smart boards and digital learning tools',
        icon: 'academic'
      },
      {
        title: 'Digital Library',
        description: 'Access to 10,000+ e-books and research papers',
        icon: 'library'
      },
      {
        title: 'Wi-Fi Campus',
        description: 'High-speed internet across entire campus',
        icon: 'wifi'
      },
      {
        title: '24/7 Support',
        description: 'Round-the-clock technical and academic support',
        icon: 'support'
      }
    ];

    res.json({
      success: true,
      highlights
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc Get active polls
// @route GET /api/polls
// @access Private
exports.getActivePolls = async (req, res) => {
  try {
    const polls = await Poll.find({
      isActive: true,
      endDate: { $gte: new Date() }
    }).sort('-createdAt');

    res.json({
      success: true,
      polls
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// @desc Submit poll vote
// @route POST /api/polls/:id/vote
// @access Private
exports.submitPollVote = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    const { optionIndex } = req.body;

    poll.options[optionIndex].votes += 1;
    await poll.save();

    res.json({
      success: true,
      message: 'Vote submitted successfully'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
