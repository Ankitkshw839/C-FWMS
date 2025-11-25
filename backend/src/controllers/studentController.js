/**
 * Student Controller
 * Handles student registration, login, ratings, and complaints
 */

const prisma = require('../config/database');
const jwt = require('jsonwebtoken');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Student Registration (Simple - No verification needed)
 */
exports.registerStudent = async (req, res) => {
  try {
    const { name, studentId, email, phone } = req.body;

    // Validate required fields
    if (!name || !studentId) {
      return errorResponse(res, 'Name and Student ID are required', 400);
    }

    // Check if student ID already exists
    const existingStudent = await prisma.student.findUnique({
      where: { studentId }
    });

    if (existingStudent) {
      return errorResponse(res, 'Student ID already registered', 409);
    }

    // Create student
    const student = await prisma.student.create({
      data: {
        name,
        studentId,
        email: email || null,
        phone: phone || null
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: student.id, 
        studentId: student.studentId,
        role: 'STUDENT',
        name: student.name 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    console.log('✅ New student registered:', student.studentId);

    return successResponse(res, {
      student: {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        email: student.email,
        phone: student.phone
      },
      token
    }, 'Student registered successfully', 201);

  } catch (error) {
    console.error('❌ Student registration error:', error);
    return errorResponse(res, 'Student registration failed: ' + error.message, 500);
  }
};

/**
 * Student Login (Simple - No password)
 */
exports.loginStudent = async (req, res) => {
  try {
    const { studentId, name } = req.body;

    // Validate required fields
    if (!studentId || !name) {
      return errorResponse(res, 'Student ID and Name are required', 400);
    }

    // Find student
    const student = await prisma.student.findUnique({
      where: { studentId }
    });

    if (!student) {
      return errorResponse(res, 'Student not found. Please register first.', 404);
    }

    // Verify name matches
    if (student.name.toLowerCase() !== name.toLowerCase()) {
      return errorResponse(res, 'Name does not match our records', 401);
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: student.id, 
        studentId: student.studentId,
        role: 'STUDENT',
        name: student.name 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    console.log('✅ Student logged in:', student.studentId);

    return successResponse(res, {
      student: {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        email: student.email,
        phone: student.phone
      },
      token
    }, 'Login successful');

  } catch (error) {
    console.error('❌ Student login error:', error);
    return errorResponse(res, 'Login failed: ' + error.message, 500);
  }
};

/**
 * Get Student Profile
 */
exports.getProfile = async (req, res) => {
  try {
    const studentId = req.user.id;

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        ratings: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        complaints: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!student) {
      return errorResponse(res, 'Student not found', 404);
    }

    return successResponse(res, {
      student: {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        email: student.email,
        phone: student.phone,
        totalRatings: student.ratings.length,
        totalComplaints: student.complaints.length
      },
      recentRatings: student.ratings,
      recentComplaints: student.complaints
    }, 'Profile retrieved successfully');

  } catch (error) {
    console.error('❌ Get profile error:', error);
    return errorResponse(res, 'Failed to retrieve profile: ' + error.message, 500);
  }
};

/**
 * Submit Food Rating
 */
exports.submitRating = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { dishName, rating, review, photoUrl } = req.body;

    // Validate required fields
    if (!dishName || !rating) {
      return errorResponse(res, 'Dish name and rating are required', 400);
    }

    // Validate rating value (1-5)
    if (rating < 1 || rating > 5) {
      return errorResponse(res, 'Rating must be between 1 and 5', 400);
    }

    // Create rating
    const foodRating = await prisma.foodRating.create({
      data: {
        studentId,
        dishName,
        rating: parseInt(rating),
        review: review || null,
        photoUrl: photoUrl || null,
        date: new Date()
      },
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        }
      }
    });

    console.log('✅ Rating submitted:', dishName, '-', rating, 'stars');

    return successResponse(res, {
      rating: foodRating
    }, 'Rating submitted successfully', 201);

  } catch (error) {
    console.error('❌ Submit rating error:', error);
    return errorResponse(res, 'Failed to submit rating: ' + error.message, 500);
  }
};

/**
 * Get Top Rated Dishes
 */
exports.getTopRatedDishes = async (req, res) => {
  try {
    const { limit = 5, date } = req.query;

    // Build date filter
    const dateFilter = date ? {
      date: new Date(date)
    } : {};

    // Get ratings grouped by dish
    const ratings = await prisma.foodRating.groupBy({
      by: ['dishName'],
      where: dateFilter,
      _avg: {
        rating: true
      },
      _count: {
        rating: true
      },
      orderBy: {
        _avg: {
          rating: 'desc'
        }
      },
      take: parseInt(limit)
    });

    // Get photos for top dishes
    const topDishes = await Promise.all(
      ratings.map(async (dish) => {
        const latestPhoto = await prisma.foodRating.findFirst({
          where: {
            dishName: dish.dishName,
            photoUrl: { not: null },
            ...dateFilter
          },
          orderBy: { createdAt: 'desc' },
          select: {
            photoUrl: true,
            review: true,
            student: {
              select: { name: true }
            }
          }
        });

        return {
          dishName: dish.dishName,
          averageRating: Math.round(dish._avg.rating * 10) / 10,
          totalRatings: dish._count.rating,
          photoUrl: latestPhoto?.photoUrl || null,
          review: latestPhoto?.review || null,
          studentName: latestPhoto?.student?.name || null
        };
      })
    );

    return successResponse(res, {
      dishes: topDishes
    }, 'Top rated dishes retrieved successfully');

  } catch (error) {
    console.error('❌ Get top dishes error:', error);
    return errorResponse(res, 'Failed to retrieve top dishes: ' + error.message, 500);
  }
};

/**
 * Submit Complaint
 */
exports.submitComplaint = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { subject, description, photoUrl } = req.body;

    // Validate required fields
    if (!subject || !description) {
      return errorResponse(res, 'Subject and description are required', 400);
    }

    // Create complaint
    const complaint = await prisma.complaint.create({
      data: {
        studentId,
        subject,
        description,
        photoUrl: photoUrl || null,
        status: 'PENDING'
      },
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        }
      }
    });

    console.log('✅ Complaint submitted:', subject);

    return successResponse(res, {
      complaint
    }, 'Complaint submitted successfully', 201);

  } catch (error) {
    console.error('❌ Submit complaint error:', error);
    return errorResponse(res, 'Failed to submit complaint: ' + error.message, 500);
  }
};

/**
 * Get Student's Complaints
 */
exports.getMyComplaints = async (req, res) => {
  try {
    const studentId = req.user.id;

    const complaints = await prisma.complaint.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        }
      }
    });

    return successResponse(res, {
      complaints
    }, 'Complaints retrieved successfully');

  } catch (error) {
    console.error('❌ Get complaints error:', error);
    return errorResponse(res, 'Failed to retrieve complaints: ' + error.message, 500);
  }
};

/**
 * Get All Complaints (Admin/Staff)
 */
exports.getAllComplaints = async (req, res) => {
  try {
    const { status, limit = 50 } = req.query;

    const whereClause = status ? { status } : {};

    const complaints = await prisma.complaint.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit),
      include: {
        student: {
          select: {
            name: true,
            studentId: true,
            email: true
          }
        }
      }
    });

    // Get complaint statistics
    const stats = await prisma.complaint.groupBy({
      by: ['status'],
      _count: true
    });

    return successResponse(res, {
      complaints,
      statistics: stats.reduce((acc, stat) => {
        acc[stat.status] = stat._count;
        return acc;
      }, {})
    }, 'All complaints retrieved successfully');

  } catch (error) {
    console.error('❌ Get all complaints error:', error);
    return errorResponse(res, 'Failed to retrieve complaints: ' + error.message, 500);
  }
};

/**
 * Update Complaint Status (Admin/Staff)
 */
exports.updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, response } = req.body;
    const userId = req.user.id;

    // Validate status
    const validStatuses = ['PENDING', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return errorResponse(res, 'Invalid status', 400);
    }

    const complaint = await prisma.complaint.update({
      where: { id: parseInt(id) },
      data: {
        status,
        response: response || null,
        respondedBy: userId,
        respondedAt: new Date()
      },
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        }
      }
    });

    console.log('✅ Complaint updated:', id);

    return successResponse(res, {
      complaint
    }, 'Complaint updated successfully');

  } catch (error) {
    console.error('❌ Update complaint error:', error);
    return errorResponse(res, 'Failed to update complaint: ' + error.message, 500);
  }
};

/**
 * Get All Ratings with Photos (For Dashboard Display)
 */
exports.getAllRatings = async (req, res) => {
  try {
    const { date, limit = 20 } = req.query;

    const whereClause = date ? {
      date: new Date(date)
    } : {};

    const ratings = await prisma.foodRating.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit),
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        }
      }
    });

    return successResponse(res, {
      ratings
    }, 'All ratings retrieved successfully');

  } catch (error) {
    console.error('❌ Get all ratings error:', error);
    return errorResponse(res, 'Failed to retrieve ratings: ' + error.message, 500);
  }
};

/**
 * Get Public Feed (All student ratings - Social Media Style)
 */
exports.getPublicFeed = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const ratings = await prisma.foodRating.findMany({
      orderBy: [
        { upvotes: 'desc' },
        { createdAt: 'desc' }
      ],
      skip,
      take: parseInt(limit),
      include: {
        student: {
          select: {
            id: true,
            name: true,
            studentId: true
          }
        },
        votes: {
          select: {
            studentId: true,
            voteType: true
          }
        },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            student: {
              select: {
                name: true,
                studentId: true
              }
            }
          }
        },
        _count: {
          select: {
            votes: true,
            comments: true
          }
        }
      }
    });

    // Calculate total pages
    const totalRatings = await prisma.foodRating.count();
    const totalPages = Math.ceil(totalRatings / parseInt(limit));

    return successResponse(res, {
      ratings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalRatings,
        totalPages
      }
    }, 'Public feed retrieved successfully');

  } catch (error) {
    console.error('❌ Get public feed error:', error);
    return errorResponse(res, 'Failed to retrieve feed: ' + error.message, 500);
  }
};

/**
 * Vote on a rating (Upvote/Downvote)
 */
exports.voteRating = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { ratingId } = req.params;
    const { voteType } = req.body;

    // Validate vote type
    if (!['UPVOTE', 'DOWNVOTE'].includes(voteType)) {
      return errorResponse(res, 'Invalid vote type. Use UPVOTE or DOWNVOTE', 400);
    }

    // Check if rating exists
    const rating = await prisma.foodRating.findUnique({
      where: { id: parseInt(ratingId) }
    });

    if (!rating) {
      return errorResponse(res, 'Rating not found', 404);
    }

    // Check if already voted
    const existingVote = await prisma.ratingVote.findUnique({
      where: {
        ratingId_studentId: {
          ratingId: parseInt(ratingId),
          studentId
        }
      }
    });

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      if (existingVote) {
        // Update existing vote
        if (existingVote.voteType === voteType) {
          // Same vote - remove it (toggle off)
          await tx.ratingVote.delete({
            where: {
              ratingId_studentId: {
                ratingId: parseInt(ratingId),
                studentId
              }
            }
          });

          // Update vote counts
          const updateData = existingVote.voteType === 'UPVOTE'
            ? { upvotes: { decrement: 1 } }
            : { downvotes: { decrement: 1 } };

          const updatedRating = await tx.foodRating.update({
            where: { id: parseInt(ratingId) },
            data: updateData
          });

          return { action: 'removed', rating: updatedRating };
        } else {
          // Different vote - change it
          await tx.ratingVote.update({
            where: {
              ratingId_studentId: {
                ratingId: parseInt(ratingId),
                studentId
              }
            },
            data: { voteType }
          });

          // Update vote counts (increment new, decrement old)
          const updateData = voteType === 'UPVOTE'
            ? { upvotes: { increment: 1 }, downvotes: { decrement: 1 } }
            : { upvotes: { decrement: 1 }, downvotes: { increment: 1 } };

          const updatedRating = await tx.foodRating.update({
            where: { id: parseInt(ratingId) },
            data: updateData
          });

          return { action: 'changed', rating: updatedRating };
        }
      } else {
        // Create new vote
        await tx.ratingVote.create({
          data: {
            ratingId: parseInt(ratingId),
            studentId,
            voteType
          }
        });

        // Update vote counts
        const updateData = voteType === 'UPVOTE'
          ? { upvotes: { increment: 1 } }
          : { downvotes: { increment: 1 } };

        const updatedRating = await tx.foodRating.update({
          where: { id: parseInt(ratingId) },
          data: updateData
        });

        return { action: 'added', rating: updatedRating };
      }
    });

    console.log(`✅ Vote ${result.action}:`, voteType, 'on rating', ratingId);

    return successResponse(res, {
      action: result.action,
      rating: result.rating
    }, `Vote ${result.action} successfully`);

  } catch (error) {
    console.error('❌ Vote rating error:', error);
    return errorResponse(res, 'Failed to vote: ' + error.message, 500);
  }
};

/**
 * Add comment to a rating
 */
exports.addComment = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { ratingId } = req.params;
    const { comment } = req.body;

    // Validate comment
    if (!comment || comment.trim().length === 0) {
      return errorResponse(res, 'Comment cannot be empty', 400);
    }

    if (comment.length > 500) {
      return errorResponse(res, 'Comment too long (max 500 characters)', 400);
    }

    // Check if rating exists
    const rating = await prisma.foodRating.findUnique({
      where: { id: parseInt(ratingId) }
    });

    if (!rating) {
      return errorResponse(res, 'Rating not found', 404);
    }

    // Create comment
    const newComment = await prisma.ratingComment.create({
      data: {
        ratingId: parseInt(ratingId),
        studentId,
        comment: comment.trim()
      },
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        }
      }
    });

    console.log('✅ Comment added to rating:', ratingId);

    return successResponse(res, {
      comment: newComment
    }, 'Comment added successfully', 201);

  } catch (error) {
    console.error('❌ Add comment error:', error);
    return errorResponse(res, 'Failed to add comment: ' + error.message, 500);
  }
};

/**
 * Get comments for a rating
 */
exports.getComments = async (req, res) => {
  try {
    const { ratingId } = req.params;

    const comments = await prisma.ratingComment.findMany({
      where: { ratingId: parseInt(ratingId) },
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        }
      }
    });

    return successResponse(res, {
      comments
    }, 'Comments retrieved successfully');

  } catch (error) {
    console.error('❌ Get comments error:', error);
    return errorResponse(res, 'Failed to retrieve comments: ' + error.message, 500);
  }
};

/**
 * Get most upvoted dishes (Social Media Style)
 */
exports.getMostUpvotedDishes = async (req, res) => {
  try {
    const { limit = 5, date } = req.query;

    // Build date filter for today or specific date
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const dateFilter = {
      createdAt: {
        gte: startOfDay,
        lte: endOfDay
      }
    };

    const topRatings = await prisma.foodRating.findMany({
      where: dateFilter,
      orderBy: [
        { upvotes: 'desc' },
        { rating: 'desc' },
        { createdAt: 'desc' }
      ],
      take: parseInt(limit),
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        },
        _count: {
          select: {
            votes: true,
            comments: true
          }
        }
      }
    });

    // Get the highest upvote count
    const maxUpvotes = topRatings.length > 0 ? topRatings[0].upvotes : 0;

    // Include all dishes with the same highest upvote count (handles ties)
    const bestDishes = topRatings.filter(dish => dish.upvotes === maxUpvotes && maxUpvotes > 0);

    return successResponse(res, {
      dishes: bestDishes.length > 0 ? bestDishes : topRatings,
      date: targetDate.toISOString().split('T')[0],
      maxUpvotes
    }, 'Most upvoted dishes retrieved successfully');

  } catch (error) {
    console.error('❌ Get most upvoted dishes error:', error);
    return errorResponse(res, 'Failed to retrieve dishes: ' + error.message, 500);
  }
};

/**
 * Get best dishes by date (Historical view)
 */
exports.getBestDishesByDate = async (req, res) => {
  try {
    const { startDate, endDate, limit = 10 } = req.query;

    if (!startDate || !endDate) {
      return errorResponse(res, 'Start date and end date are required', 400);
    }

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    // Get all ratings in date range
    const ratings = await prisma.foodRating.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end
        }
      },
      orderBy: [
        { upvotes: 'desc' },
        { rating: 'desc' }
      ],
      include: {
        student: {
          select: {
            name: true,
            studentId: true
          }
        },
        _count: {
          select: {
            votes: true,
            comments: true
          }
        }
      }
    });

    // Group by date
    const dishesByDate = {};
    ratings.forEach(rating => {
      const dateKey = rating.createdAt.toISOString().split('T')[0];
      if (!dishesByDate[dateKey]) {
        dishesByDate[dateKey] = [];
      }
      dishesByDate[dateKey].push(rating);
    });

    // Get top dishes for each date
    const bestByDate = Object.keys(dishesByDate).map(date => {
      const dayDishes = dishesByDate[date];
      const maxUpvotes = Math.max(...dayDishes.map(d => d.upvotes));
      const winners = dayDishes.filter(d => d.upvotes === maxUpvotes && maxUpvotes > 0);
      
      return {
        date,
        dishes: winners.length > 0 ? winners : dayDishes.slice(0, 1),
        maxUpvotes
      };
    }).sort((a, b) => new Date(b.date) - new Date(a.date));

    return successResponse(res, {
      bestDishesByDate: bestByDate.slice(0, parseInt(limit))
    }, 'Historical best dishes retrieved successfully');

  } catch (error) {
    console.error('❌ Get best dishes by date error:', error);
    return errorResponse(res, 'Failed to retrieve historical data: ' + error.message, 500);
  }
};
