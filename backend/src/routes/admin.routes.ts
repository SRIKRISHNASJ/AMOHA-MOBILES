import { Router, Request, Response, NextFunction } from 'express';
import adminController from '../controllers/admin.controller';
import productController from '../controllers/product.controller';
import categoryController from '../controllers/category.controller';
import brandController from '../controllers/brand.controller';
import orderController from '../controllers/order.controller';
import userController from '../controllers/user.controller';
import bannerController from '../controllers/banner.controller';
import { authenticate } from '../middleware/auth.middleware';
import { isAdmin } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { createProductSchema, updateProductSchema } from '../validators/product.validator';
import { updateOrderStatusSchema } from '../validators/order.validator';
import couponService from '../services/coupon.service';
import productService from '../services/product.service';
import { sendSuccess, sendCreated, sendMessage } from '../utils/response.util';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, isAdmin);

// ====== Dashboard ======
router.get('/dashboard/stats', adminController.getDashboard);
router.get('/dashboard/revenue', adminController.getMonthlyRevenue);
router.get('/dashboard/top-products', adminController.getTopProducts);
router.get('/dashboard/recent-orders', adminController.getRecentOrders);
router.get('/sales-report', adminController.getSalesReport);

// ====== Products ======
router.get('/products', productController.getAll);
router.get('/products/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const Product = (await import('../models/product.model')).default;
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      const { NotFoundError } = await import('../errors/app-error');
      throw new NotFoundError('Product');
    }
    sendSuccess(res, product, 'Product fetched');
  } catch (error) {
    next(error);
  }
});
router.post('/products', validate(createProductSchema), productController.create);
router.put('/products/:id', validate(updateProductSchema), productController.update);
router.delete('/products/:id', productController.delete);
router.patch('/products/:id/stock', productController.updateStock);

// ====== Categories ======
router.get('/categories', categoryController.getAll);
router.get('/categories/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const Category = (await import('../models/category.model')).default;
    const category = await Category.findById(req.params.id).lean();
    if (!category) {
      const { NotFoundError } = await import('../errors/app-error');
      throw new NotFoundError('Category');
    }
    sendSuccess(res, category, 'Category fetched');
  } catch (error) {
    next(error);
  }
});
router.post('/categories', categoryController.create);
router.put('/categories/:id', categoryController.update);
router.delete('/categories/:id', categoryController.delete);

// ====== Brands ======
router.get('/brands', brandController.getAll);
router.get('/brands/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const Brand = (await import('../models/brand.model')).default;
    const brand = await Brand.findById(req.params.id).lean();
    if (!brand) {
      const { NotFoundError } = await import('../errors/app-error');
      throw new NotFoundError('Brand');
    }
    sendSuccess(res, brand, 'Brand fetched');
  } catch (error) {
    next(error);
  }
});
router.post('/brands', brandController.create);
router.put('/brands/:id', brandController.update);
router.delete('/brands/:id', brandController.delete);

// ====== Orders ======
router.get('/orders', orderController.getAllOrders);
router.get('/orders/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const Order = (await import('../models/order.model')).default;
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name thumbnail price')
      .lean();
    if (!order) {
      const { NotFoundError } = await import('../errors/app-error');
      throw new NotFoundError('Order');
    }
    sendSuccess(res, order, 'Order fetched');
  } catch (error) {
    next(error);
  }
});
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), orderController.updateOrderStatus);
router.post('/orders/:id/refund', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const Order = (await import('../models/order.model')).default;
    const order = await Order.findById(req.params.id);
    if (!order) {
      const { NotFoundError } = await import('../errors/app-error');
      throw new NotFoundError('Order');
    }
    order.orderStatus = 'returned' as any;
    order.statusHistory.push({
      status: 'returned',
      date: new Date(),
      message: `Refund processed: ${req.body.reason || 'No reason provided'}`,
    });
    order.paymentStatus = 'refunded' as any;
    await order.save();
    const updated = await Order.findById(order._id).populate('items.product');
    sendSuccess(res, updated, 'Refund processed');
  } catch (error) {
    next(error);
  }
});

// ====== Users ======
router.get('/users', userController.getAllUsers);
router.get('/users/:id', userController.getUserById);
router.patch('/users/:id/block', userController.toggleBlock);
router.delete('/users/:id', userController.deleteUser);

// ====== Banners ======
router.get('/banners', bannerController.getAllAdmin);
router.post('/banners', bannerController.create);
router.put('/banners/:id', bannerController.update);
router.patch('/banners/:id/toggle', bannerController.toggleActive);
router.delete('/banners/:id', bannerController.delete);

// ====== Coupons ======
router.get('/coupons', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const coupons = await couponService.getAll();
    sendSuccess(res, coupons, 'Coupons fetched');
  } catch (error) {
    next(error);
  }
});
router.get('/coupons/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const Coupon = (await import('../models/coupon.model')).default;
    const coupon = await Coupon.findById(req.params.id).lean();
    if (!coupon) {
      const { NotFoundError } = await import('../errors/app-error');
      throw new NotFoundError('Coupon');
    }
    sendSuccess(res, coupon, 'Coupon fetched');
  } catch (error) {
    next(error);
  }
});
router.post('/coupons', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const coupon = await couponService.create(req.body);
    sendCreated(res, coupon, 'Coupon created');
  } catch (error) {
    next(error);
  }
});
router.put('/coupons/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const coupon = await couponService.update(req.params.id, req.body);
    sendSuccess(res, coupon, 'Coupon updated');
  } catch (error) {
    next(error);
  }
});
router.delete('/coupons/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await couponService.delete(req.params.id);
    sendMessage(res, 'Coupon deleted');
  } catch (error) {
    next(error);
  }
});

// ====== Reviews ======
router.get('/reviews', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const result = await productService.getAllReviews(page, limit);
    sendSuccess(res, result, 'Reviews fetched');
  } catch (error) {
    next(error);
  }
});
router.patch('/reviews/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Reviews are embedded in products, so this is a no-op status update for now
    sendSuccess(res, { _id: req.params.id, status: req.body.status }, 'Review status updated');
  } catch (error) {
    next(error);
  }
});
router.patch('/reviews/:id/approve', async (req: Request, res: Response, next: NextFunction) => {
  try {
    sendSuccess(res, { _id: req.params.id, status: 'approved' }, 'Review approved');
  } catch (error) {
    next(error);
  }
});
router.delete('/reviews/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Find and delete review from the product that contains it
    const Product = (await import('../models/product.model')).default;
    const product = await Product.findOne({ 'reviews._id': req.params.id });
    if (!product) {
      const { NotFoundError } = await import('../errors/app-error');
      throw new NotFoundError('Review');
    }
    product.reviews = product.reviews.filter(
      (r) => r._id?.toString() !== req.params.id,
    );
    product.numReviews = product.reviews.length;
    product.ratings = product.numReviews > 0
      ? Math.round((product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.numReviews) * 10) / 10
      : 0;
    await product.save();
    sendMessage(res, 'Review deleted');
  } catch (error) {
    next(error);
  }
});

export default router;
