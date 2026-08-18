const productDao = require('../dao/productDao');

/**
 * @desc    Get paginated products for logged-in user with search & filters
 * @route   GET /api/items
 * @access  Private
 */
const getProducts = async (req, res, next) => {
  try {
    const { search, timeframe, page = 1, limit = 20 } = req.query;

    const result = await productDao.findAll({
      userId: req.user._id,
      search,
      timeframe,
      page,
      limit
    });

    res.status(200).json({
      success: true,
      count: result.products.length,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      data: result.products
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single product by ID
 * @route   GET /api/items/:id
 * @access  Private
 */
const getProductById = async (req, res, next) => {
  try {
    const product = await productDao.findById(req.params.id, req.user._id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new product with expiry date & optional UPC barcode
 * @route   POST /api/items
 * @access  Private
 */
const createProduct = async (req, res, next) => {
  try {
    const { title, name, upcCode, quantity, unit, expiryDate, category, notes } = req.body;

    const productTitle = title || name;

    if (!productTitle || !expiryDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide product title and expiry date'
      });
    }

    const productData = {
      userId: req.user._id,
      title: productTitle,
      upcCode: upcCode || '',
      quantity: quantity !== undefined ? Number(quantity) : 1,
      unit: unit || 'pcs',
      expiryDate: new Date(expiryDate),
      category: category || 'General',
      notes: notes || ''
    };

    const newProduct = await productDao.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: newProduct
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update product details
 * @route   PUT /api/items/:id
 * @access  Private
 */
const updateProduct = async (req, res, next) => {
  try {
    const { title, name, upcCode, quantity, unit, expiryDate, category, notes } = req.body;

    const existingProduct = await productDao.findById(req.params.id, req.user._id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id ${req.params.id}`
      });
    }

    const updateData = {};
    if (title || name) updateData.title = title || name;
    if (upcCode !== undefined) updateData.upcCode = upcCode;
    if (quantity !== undefined) updateData.quantity = Number(quantity);
    if (unit !== undefined) updateData.unit = unit;
    if (expiryDate) updateData.expiryDate = new Date(expiryDate);
    if (category !== undefined) updateData.category = category;
    if (notes !== undefined) updateData.notes = notes;

    const updatedProduct = await productDao.update(req.params.id, req.user._id, updateData);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete product
 * @route   DELETE /api/items/:id
 * @access  Private
 */
const deleteProduct = async (req, res, next) => {
  try {
    const deletedProduct = await productDao.delete(req.params.id, req.user._id);

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: `Product not found with id ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
