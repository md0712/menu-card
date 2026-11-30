import { TransactionModel } from '../models/Transaction.js';
import { OrderModel } from '../models/Order.js';
import { isConnectedToMongo } from '../config/database.js';

let inMemoryTransactions = [];

const generateTransactionId = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `TXN-${dateStr}-${randomPart}`;
};

export const getTransactions = async (req, res) => {
  try {
    const {
      search = '',
      status = 'all',
      paymentMethod = 'all',
      startDate,
      endDate,
      limit = 100,
    } = req.query;

    if (isConnectedToMongo) {
      const query = {};

      if (status && status !== 'all') {
        query.paymentStatus = new RegExp(`^${status}$`, 'i');
      }

      if (paymentMethod && paymentMethod !== 'all') {
        query.paymentMethod = new RegExp(`^${paymentMethod}$`, 'i');
      }

      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) query.createdAt.$lte = new Date(endDate);
      }

      if (search) {
        const regex = new RegExp(search.trim(), 'i');
        query.$or = [
          { transactionId: regex },
          { orderId: regex },
          { customerName: regex },
          { customerPhone: regex },
          { tableNumber: regex },
          { referenceId: regex },
        ];
      }

      const transactions = await TransactionModel.find(query)
        .sort({ createdAt: -1 })
        .limit(Number(limit));

      return res.json(transactions);
    }

    // Fallback to in-memory transactions
    let filtered = [...inMemoryTransactions];

    if (status && status !== 'all') {
      filtered = filtered.filter(
        (t) => t.paymentStatus?.toLowerCase() === status.toLowerCase()
      );
    }

    if (paymentMethod && paymentMethod !== 'all') {
      filtered = filtered.filter(
        (t) => t.paymentMethod?.toLowerCase() === paymentMethod.toLowerCase()
      );
    }

    if (search) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.transactionId?.toLowerCase().includes(q) ||
          t.orderId?.toLowerCase().includes(q) ||
          t.customerName?.toLowerCase().includes(q) ||
          t.customerPhone?.toLowerCase().includes(q) ||
          String(t.tableNumber).includes(q) ||
          t.referenceId?.toLowerCase().includes(q)
      );
    }

    res.json(filtered.slice(0, Number(limit)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getTransactionStats = async (req, res) => {
  try {
    let allTransactions = [];

    if (isConnectedToMongo) {
      allTransactions = await TransactionModel.find();
    } else {
      allTransactions = [...inMemoryTransactions];
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    let totalRevenue = 0;
    let todayRevenue = 0;
    let completedCount = 0;
    let pendingCount = 0;
    let refundedCount = 0;
    const paymentBreakdown = {
      UPI: 0,
      Cash: 0,
      Card: 0,
      NetBanking: 0,
      Counter: 0,
      'WhatsApp Pay': 0,
    };

    allTransactions.forEach((txn) => {
      const amount = Number(txn.grandTotal) || 0;
      const isCompleted = txn.paymentStatus?.toLowerCase() === 'completed';
      const isPending = txn.paymentStatus?.toLowerCase() === 'pending';
      const isRefunded = txn.paymentStatus?.toLowerCase() === 'refunded';

      if (isCompleted) {
        totalRevenue += amount;
        completedCount++;

        const txnDate = new Date(txn.createdAt);
        if (txnDate >= startOfToday) {
          todayRevenue += amount;
        }

        const method = txn.paymentMethod || 'UPI';
        if (paymentBreakdown[method] !== undefined) {
          paymentBreakdown[method] += amount;
        } else {
          paymentBreakdown[method] = amount;
        }
      } else if (isPending) {
        pendingCount++;
      } else if (isRefunded) {
        refundedCount++;
      }
    });

    const averageOrderValue =
      completedCount > 0 ? Math.round(totalRevenue / completedCount) : 0;

    res.json({
      totalRevenue,
      todayRevenue,
      completedCount,
      pendingCount,
      refundedCount,
      totalCount: allTransactions.length,
      averageOrderValue,
      paymentBreakdown,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createTransaction = async (req, res) => {
  try {
    const {
      orderId,
      customerName,
      customerPhone,
      tableNumber,
      orderType,
      items,
      subTotal,
      taxAmount,
      serviceCharge,
      discount,
      grandTotal,
      paymentMethod,
      paymentStatus,
      referenceId,
      settledBy,
      notes,
    } = req.body;

    const uniqueTxnId = generateTransactionId();
    const effectiveOrderId =
      orderId || `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    const txnData = {
      transactionId: uniqueTxnId,
      orderId: effectiveOrderId,
      customerName: customerName || 'Guest Diner',
      customerPhone: customerPhone || '',
      tableNumber: tableNumber || '1',
      orderType: orderType || 'dine_in',
      items: Array.isArray(items) ? items : [],
      subTotal: Number(subTotal) || Number(grandTotal) || 0,
      taxAmount: Number(taxAmount) || 0,
      serviceCharge: Number(serviceCharge) || 0,
      discount: Number(discount) || 0,
      grandTotal: Number(grandTotal) || 0,
      paymentMethod: paymentMethod || 'UPI',
      paymentStatus: paymentStatus || 'Completed',
      referenceId: referenceId || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      settledBy: settledBy || 'Admin Cashier',
      notes: notes || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    let savedTxn;
    if (isConnectedToMongo) {
      savedTxn = await TransactionModel.create(txnData);
      // Auto-update associated order paymentStatus to 'paid'
      try {
        await OrderModel.findOneAndUpdate(
          { $or: [{ orderId: effectiveOrderId }, { _id: effectiveOrderId }] },
          { paymentStatus: 'paid' }
        );
      } catch (_) {}
    } else {
      savedTxn = { ...txnData, id: uniqueTxnId };
      inMemoryTransactions.unshift(savedTxn);
    }

    res.status(201).json(savedTxn);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateTransactionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, paymentMethod, referenceId, notes } = req.body;

    const updateFields = { updatedAt: new Date().toISOString() };
    if (paymentStatus) updateFields.paymentStatus = paymentStatus;
    if (paymentMethod) updateFields.paymentMethod = paymentMethod;
    if (referenceId) updateFields.referenceId = referenceId;
    if (notes !== undefined) updateFields.notes = notes;

    if (isConnectedToMongo) {
      const updated = await TransactionModel.findOneAndUpdate(
        { $or: [{ transactionId: id }, { _id: id }] },
        updateFields,
        { new: true }
      );
      if (updated) return res.json(updated);
    }

    const txn = inMemoryTransactions.find(
      (t) => t.id === id || t.transactionId === id || t._id === id
    );
    if (txn) {
      Object.assign(txn, updateFields);
      return res.json(txn);
    }

    res.status(404).json({ error: 'Transaction record not found' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    if (isConnectedToMongo) {
      await TransactionModel.findOneAndDelete({
        $or: [{ transactionId: id }, { _id: id }],
      });
      return res.json({ message: 'Transaction record deleted successfully' });
    }

    inMemoryTransactions = inMemoryTransactions.filter(
      (t) => t.id !== id && t.transactionId !== id && t._id !== id
    );
    res.json({ message: 'Transaction record deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
