/**
 * File Upload Routes
 * Example routes demonstrating file upload functionality
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { upload, imageUpload, documentUpload, handleUploadError } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Upload single file
 * POST /api/upload/single
 */
router.post(
  '/single',
  authenticate,
  uploadLimiter,
  upload.single('file'),
  handleUploadError,
  (req, res) => {
    if (!req.file) {
      return errorResponse(res, 'No file uploaded', 400);
    }

    successResponse(res, {
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        path: `/uploads/${req.file.filename}`,
      },
    }, 'File uploaded successfully');
  }
);

/**
 * Upload multiple files
 * POST /api/upload/multiple
 */
router.post(
  '/multiple',
  authenticate,
  uploadLimiter,
  upload.array('files', 5), // Max 5 files
  handleUploadError,
  (req, res) => {
    if (!req.files || req.files.length === 0) {
      return errorResponse(res, 'No files uploaded', 400);
    }

    const files = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      path: `/uploads/${file.filename}`,
    }));

    successResponse(res, { files }, 'Files uploaded successfully');
  }
);

/**
 * Upload image only
 * POST /api/upload/image
 */
router.post(
  '/image',
  authenticate,
  uploadLimiter,
  imageUpload.single('image'),
  handleUploadError,
  (req, res) => {
    if (!req.file) {
      return errorResponse(res, 'No image uploaded', 400);
    }

    successResponse(res, {
      image: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`,
      },
    }, 'Image uploaded successfully');
  }
);

/**
 * Upload document only
 * POST /api/upload/document
 */
router.post(
  '/document',
  authenticate,
  uploadLimiter,
  documentUpload.single('document'),
  handleUploadError,
  (req, res) => {
    if (!req.file) {
      return errorResponse(res, 'No document uploaded', 400);
    }

    successResponse(res, {
      document: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`,
      },
    }, 'Document uploaded successfully');
  }
);

module.exports = router;
