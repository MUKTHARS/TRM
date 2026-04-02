import { Router } from 'express';
import { RefiningController } from '@/controllers/refining.controller';
import { authenticate, requireAdmin } from '@/middleware/auth';

const router = Router();

/**
 * @route   POST /api/v1/refining/quotes
 * @desc    Create a new refining quote request
 * @access  Private
 */
router.post('/quotes', authenticate, RefiningController.createQuoteRequest);

/**
 * @route   GET /api/v1/refining/quotes
 * @desc    List refining quotes
 * @access  Private (Customers see own, Admin/Staff see all)
 */
router.get('/quotes', authenticate, RefiningController.listQuotes);

/**
 * @route   GET /api/v1/refining/quotes/:quoteId
 * @desc    Get refining quote by ID
 * @access  Private (Owner or Admin/Staff)
 */
router.get('/quotes/:quoteId', authenticate, RefiningController.getQuote);

/**
 * @route   GET /api/v1/refining/quotes/number/:quoteNumber
 * @desc    Get refining quote by quote number
 * @access  Private (Owner or Admin/Staff)
 */
router.get('/quotes/number/:quoteNumber', authenticate, RefiningController.getQuoteByNumber);

/**
 * @route   PUT /api/v1/refining/quotes/:quoteId
 * @desc    Update refining quote
 * @access  Private (Admin/Staff only for status updates)
 */
router.put('/quotes/:quoteId', authenticate, RefiningController.updateQuote);

/**
 * @route   POST /api/v1/refining/quotes/:quoteId/estimate
 * @desc    Provide quote estimate (Admin/Staff only)
 * @access  Private (Admin/Staff)
 */
router.post('/quotes/:quoteId/estimate', authenticate, requireAdmin, RefiningController.provideQuoteEstimate);

/**
 * @route   POST /api/v1/refining/calculate
 * @desc    Calculate refining estimate (calculator)
 * @access  Public
 */
router.post('/calculate', RefiningController.calculateEstimate);

/**
 * @route   GET /api/v1/refining/services
 * @desc    Get available refining services
 * @access  Public
 */
router.get('/services', RefiningController.getServices);

/**
 * @route   POST /api/v1/refining/quotes/:quoteId/accept
 * @desc    Accept quote and create order
 * @access  Private
 */
router.post('/quotes/:quoteId/accept', authenticate, RefiningController.acceptQuote);

/**
 * @route   PUT /api/v1/refining/quotes/items/:itemId
 * @desc    Update quote item
 * @access  Private (Admin/Staff only)
 */
router.put('/quotes/items/:itemId', authenticate, requireAdmin, RefiningController.updateQuoteItem);

export default router;

