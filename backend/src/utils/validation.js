/**
 * Zod Validation Schemas
 * Input validation for all API endpoints
 */

const { z } = require('zod');

// Auth Schemas
const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'STAFF']).optional(),
});

// Menu Schemas
const createMenuItemSchema = z.object({
  itemName: z.string().min(2, 'Item name must be at least 2 characters'),
  category: z.string().min(2, 'Category is required'),
  calories: z.number().int().min(0, 'Calories must be a positive number'),
});

const updateMenuItemSchema = z.object({
  itemName: z.string().min(2).optional(),
  category: z.string().min(2).optional(),
  calories: z.number().int().min(0).optional(),
});

// Preparation Schema
const addPreparationSchema = z.object({
  mealId: z.number().int().positive('Meal ID is required'),
  itemName: z.string().min(2, 'Item name is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  quantityPrepared: z.number().positive('Quantity must be positive'),
  unit: z.string().min(1, 'Unit is required'),
});

// Consumption Schema
const addConsumptionSchema = z.object({
  prepId: z.number().int().positive('Preparation ID is required'),
  studentsServed: z.number().int().positive('Number of students must be positive'),
  quantityConsumed: z.number().positive('Quantity consumed must be positive'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
});

// Waste Schema
const addWasteSchema = z.object({
  prepId: z.number().int().positive('Preparation ID is required'),
  leftoverQuantity: z.number().min(0, 'Leftover quantity must be non-negative'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  notes: z.string().optional(),
});

// Inventory Schemas
const addInventorySchema = z.object({
  name: z.string().min(2, 'Item name must be at least 2 characters'),
  stockQuantity: z.number().min(0, 'Stock quantity must be non-negative'),
  unit: z.string().min(1, 'Unit is required'),
  minThreshold: z.number().min(0, 'Threshold must be non-negative').optional(),
});

const updateInventorySchema = z.object({
  name: z.string().min(2).optional(),
  stockQuantity: z.number().min(0).optional(),
  unit: z.string().min(1).optional(),
  minThreshold: z.number().min(0).optional(),
});

/**
 * Validation middleware
 * @param {Object} schema - Zod schema
 * @returns {Function} Express middleware
 */
const validate = (schema) => {
  return (req, res, next) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      }
      next(error);
    }
  };
};

module.exports = {
  validate,
  loginSchema,
  registerSchema,
  createMenuItemSchema,
  updateMenuItemSchema,
  addPreparationSchema,
  addConsumptionSchema,
  addWasteSchema,
  addInventorySchema,
  updateInventorySchema,
};
