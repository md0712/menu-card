import { generateOrderId } from '../utils/generateOrderId.js';

// In-Memory store fallback
let mockOrders = [];

export const orderService = {
  create: async (orderData) => {
    const newOrder = {
      ...orderData,
      id: generateOrderId(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    mockOrders.unshift(newOrder);
    return newOrder;
  },

  getAll: async () => {
    return mockOrders;
  },

  updateStatus: async (orderId, status) => {
    const order = mockOrders.find((o) => o.id === orderId);
    if (order) {
      order.status = status;
      return order;
    }
    return null;
  }
};
