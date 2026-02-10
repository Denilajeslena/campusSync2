const Club = require('../models/Club');

// GET /api/club-admin/my-club
exports.getMyClub = async (req, res) => {
  try {
    const club = await Club.findOne({ _id: req.user.clubId })
      .select('name slug description');
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }
    res.json(club);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
