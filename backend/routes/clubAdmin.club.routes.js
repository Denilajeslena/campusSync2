const express = require('express');
const requireClubAdmin = require('../middleware/requireClubAdmin');
const clubAdminClubController = require('../controllers/clubAdmin.club.controller');

const router = express.Router();

// GET /api/club-admin/my-club
router.get('/my-club', requireClubAdmin, clubAdminClubController.getMyClub);

module.exports = router;
