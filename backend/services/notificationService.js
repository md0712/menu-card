export const notificationService = {
  notifyKitchen: (order) => {
    console.log(`🔔 Kitchen Alert: New order #${order.id} for Table ${order.tableNumber}`);
  },

  notifyCustomer: (order, status) => {
    console.log(`📲 Customer Notification: Order #${order.id} status updated to: ${status}`);
  }
};
