import { generateOrderId } from '../utils/generateOrderId.js';

// In-Memory store fallback
let liveOrders = [];

export const orderService = {
  create: async (orderData) => {
    const newOrder = {
      ...orderData,
      id: generateOrderId(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    liveOrders.unshift(newOrder);
    return newOrder;
  },

  getAll: async () => {
    return liveOrders;
  },

  updateStatus: async (orderId, status) => {
    const order = liveOrders.find((o) => o.id === orderId);
    if (order) {
      order.status = status;
      return order;
    }
    return null;
  }
};
