/**
 * Student Routes
 * Handles student authentication, ratings, and complaints
 */

const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate, isStaffOrAdmin } = require('../middleware/auth');

// Public Routes (No authentication needed)
router.post('/register', studentController.registerStudent);
router.post('/login', studentController.loginStudent);

// Protected Routes (Student authentication required)
router.get('/profile', authenticate, studentController.getProfile);
router.post('/ratings', authenticate, studentController.submitRating);
router.get('/ratings/top', studentController.getTopRatedDishes); // Public - anyone can view
router.get('/ratings/all', studentController.getAllRatings); // Public - for dashboard display
router.post('/complaints', authenticate, studentController.submitComplaint);
router.get('/complaints/my', authenticate, studentController.getMyComplaints);

// Social Media Features (Public & Protected)
router.get('/feed', studentController.getPublicFeed); // Public feed - anyone can view
router.get('/ratings/most-upvoted', studentController.getMostUpvotedDishes); // Public - today's best
router.get('/ratings/best-by-date', studentController.getBestDishesByDate); // Public - historical best dishes
router.post('/ratings/:ratingId/vote', authenticate, studentController.voteRating); // Protected
router.post('/ratings/:ratingId/comments', authenticate, studentController.addComment); // Protected
router.get('/ratings/:ratingId/comments', studentController.getComments); // Public

// Admin/Staff Routes (Requires admin or staff role)
router.get('/complaints/all', authenticate, isStaffOrAdmin, studentController.getAllComplaints);
router.put('/complaints/:id', authenticate, isStaffOrAdmin, studentController.updateComplaintStatus);

module.exports = router;
