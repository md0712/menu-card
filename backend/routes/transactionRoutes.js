import express from 'express';
import {
  getTransactions,
  getTransactionStats,
  createTransaction,
  updateTransactionStatus,
  deleteTransaction,
} from '../controllers/transactionController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getTransactions);
router.get('/stats', getTransactionStats);
router.post('/', createTransaction);
router.patch('/:id/status', updateTransactionStatus);
router.delete('/:id', deleteTransaction);

export default router;
