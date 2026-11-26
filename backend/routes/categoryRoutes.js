import express from 'express';
import { getCategories, saveCategories } from '../controllers/categoryController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', verifyAdmin, saveCategories);

export default router;
