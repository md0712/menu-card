import express from 'express';
import { getMenuItems, addMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menuController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getMenuItems);
router.post('/', verifyAdmin, addMenuItem);
router.put('/:id', verifyAdmin, updateMenuItem);
router.delete('/:id', verifyAdmin, deleteMenuItem);

export default router;
