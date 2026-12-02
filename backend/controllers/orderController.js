import { OrderModel } from '../models/Order.js';
import { TransactionModel } from '../models/Transaction.js';
import { isConnectedToMongo } from '../config/database.js';
import { generateOrderId } from '../utils/generateOrderId.js';
import { notificationService } from '../services/notificationService.js';
import { whatsappService } from '../services/whatsappService.js';

let inMemoryOrders = [];

export const createOrder = async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      customerAddress,
      tableNumber,
      orderType,
      items,
      specialInstructions,
      subTotal,
      taxAmount,
      serviceCharge,
      grandTotal,
      paymentMethod,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    const uniqueId = generateOrderId();
    const resolvedType = orderType || 'dine_in';

    const orderData = {
      orderId: uniqueId,
      customerName: customerName ? String(customerName).trim() : '',
      customerPhone: customerPhone || '',
      customerAddress: customerAddress ? String(customerAddress).trim() : '',
      tableNumber: resolvedType === 'dine_in' ? (tableNumber || '1') : resolvedType === 'delivery' ? 'Delivery' : 'Takeaway',
      orderType: resolvedType,
      items,
      specialInstructions: specialInstructions || '',
      subTotal: Number(subTotal),
      taxAmount: Number(taxAmount || 0),
      serviceCharge: Number(serviceCharge || 0),
      grandTotal: Number(grandTotal),
      status: 'pending',
      paymentMethod: paymentMethod || 'Counter',
      paymentStatus: paymentMethod === 'Counter' ? 'unpaid' : 'paid',
      whatsappDelivered: true,
      whatsappDeliveryTime: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    let savedOrder;

    if (isConnectedToMongo) {
      savedOrder = await OrderModel.create(orderData);
    } else {
      savedOrder = { ...orderData, id: uniqueId };
      inMemoryOrders.unshift(savedOrder);
    }

    // Auto-record transaction entry in database
    try {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const txnId = `TXN-${dateStr}-${Math.floor(1000 + Math.random() * 9000)}`;
      const txnRecord = {
        transactionId: txnId,
        orderId: uniqueId,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        customerAddress: orderData.customerAddress,
        tableNumber: orderData.tableNumber,
        orderType: orderData.orderType,
        items: orderData.items,
        subTotal: orderData.subTotal,
        taxAmount: orderData.taxAmount,
        serviceCharge: orderData.serviceCharge,
        discount: 0,
        grandTotal: orderData.grandTotal,
        paymentMethod: orderData.paymentMethod || 'UPI',
        paymentStatus: orderData.paymentStatus === 'paid' ? 'Completed' : 'Pending',
        referenceId: `REF-${Math.floor(100000 + Math.random() * 900000)}`,
        settledBy: 'System Auto',
        notes: orderData.customerAddress
          ? `${orderData.orderType === 'delivery' ? 'Delivery' : 'Order'} Address: ${orderData.customerAddress}`
          : `Order placed for Table #${orderData.tableNumber}`,
      };

      if (isConnectedToMongo) {
        await TransactionModel.create(txnRecord);
      }
    } catch (txnErr) {
      console.warn('Auto transaction recording notice:', txnErr.message);
    }

    notificationService.notifyKitchen(savedOrder);

    // Automatically send bill to customer WhatsApp in the background
    if (orderData.customerPhone) {
      whatsappService.sendInvoiceToCustomer(orderData).catch((err) => {
        console.warn('Background WhatsApp bill dispatch notice:', err.message);
      });
    }

    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getOrders = async (req, res) => {
  try {
    if (isConnectedToMongo) {
      const orders = await OrderModel.find().sort({ createdAt: -1 });
      return res.json(orders);
    }
    res.json(inMemoryOrders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (isConnectedToMongo) {
      const updated = await OrderModel.findOneAndUpdate(
        { $or: [{ orderId: id }, { _id: id }] },
        { status },
        { new: true }
      );
      if (updated) {
        if (status === 'completed') {
          try {
            await TransactionModel.findOneAndUpdate(
              { orderId: updated.orderId || id },
              { paymentStatus: 'Completed' }
            );
          } catch (_) {}
        }
        notificationService.notifyCustomer(updated, status);
        return res.json(updated);
      }
    }

    const order = inMemoryOrders.find((o) => o.id === id || o.orderId === id);
    if (order) {
      order.status = status;
      notificationService.notifyCustomer(order, status);
      return res.json(order);
    }

    res.status(404).json({ error: 'Order not found' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const sendWhatsAppBill = async (req, res) => {
  try {
    const result = await whatsappService.sendInvoiceToCustomer(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
