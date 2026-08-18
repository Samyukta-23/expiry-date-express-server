const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/expiryController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Expiry Products & Inventory Management APIs
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     ProductInput:
 *       type: object
 *       required:
 *         - title
 *         - expiryDate
 *       properties:
 *         title:
 *           type: string
 *           example: Organic Milk 1L
 *         upcCode:
 *           type: string
 *           example: "012345678905"
 *         quantity:
 *           type: number
 *           example: 2
 *         unit:
 *           type: string
 *           example: pcs
 *         expiryDate:
 *           type: string
 *           format: date
 *           example: "2026-09-01"
 *         category:
 *           type: string
 *           example: Dairy
 *         notes:
 *           type: string
 *           example: Keep refrigerated below 4C
 *     ProductResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 64f8a7e2b1c4d92a10e5f123
 *         userId:
 *           type: string
 *           example: 64f8a7e2b1c4d92a10e5f100
 *         title:
 *           type: string
 *           example: Organic Milk 1L
 *         upcCode:
 *           type: string
 *           example: "012345678905"
 *         quantity:
 *           type: number
 *           example: 2
 *         unit:
 *           type: string
 *           example: pcs
 *         expiryDate:
 *           type: string
 *           example: "2026-09-01T00:00:00.000Z"
 *         category:
 *           type: string
 *           example: Dairy
 *         notes:
 *           type: string
 *           example: Keep refrigerated below 4C
 *         createdAt:
 *           type: string
 *         updatedAt:
 *           type: string
 *     PaginatedProductsResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         count:
 *           type: integer
 *           example: 20
 *         total:
 *           type: integer
 *           example: 45
 *         page:
 *           type: integer
 *           example: 1
 *         totalPages:
 *           type: integer
 *           example: 3
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProductResponse'
 */

// Protect all routes below with JWT authentication middleware
router.use(protect);

/**
 * @swagger
 * /api/items:
 *   get:
 *     summary: Get paginated products for the authenticated user with search & filters
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term matching product title, UPC barcode, or category
 *       - in: query
 *         name: timeframe
 *         schema:
 *           type: string
 *           enum: [all, 1month, 3months, 6months, expired]
 *         description: Expiry timeframe filter
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of items per page (max 20)
 *     responses:
 *       200:
 *         description: List of paginated products
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedProductsResponse'
 *       401:
 *         description: Unauthorized
 *   post:
 *     summary: Create a new product with expiry date and optional UPC code
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *     responses:
 *       201:
 *         description: Product created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/ProductResponse'
 *       400:
 *         description: Bad Request - Title or Expiry Date missing
 */
router.route('/')
  .get(getProducts)
  .post(createProduct);

/**
 * @swagger
 * /api/items/{id}:
 *   get:
 *     summary: Get product details by ID
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product details retrieved
 *       404:
 *         description: Product not found
 *   put:
 *     summary: Update an existing product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       404:
 *         description: Product not found
 *   delete:
 *     summary: Delete a product by ID
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       404:
 *         description: Product not found
 */
router.route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

module.exports = router;
