import express from 'express';
import { createOrder, getOrders, updateOrderStatus } from '../controllers/orderController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', createOrder);
router.get('/', verifyAdmin, getOrders);
router.patch('/:id/status', verifyAdmin, updateOrderStatus);

export default router;
