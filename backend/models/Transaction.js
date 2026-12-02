import mongoose from 'mongoose';

const transactionItemSchema = new mongoose.Schema({
  id: String,
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  isVeg: { type: Boolean, default: true },
});

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    orderId: {
      type: String,
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      default: 'Guest Diner',
      trim: true,
    },
    customerPhone: {
      type: String,
      default: '',
      trim: true,
      index: true,
    },
    customerAddress: {
      type: String,
      default: '',
      trim: true,
    },
    tableNumber: {
      type: String,
      default: '1',
    },
    orderType: {
      type: String,
      enum: ['dine_in', 'takeaway', 'delivery'],
      default: 'dine_in',
    },
    items: [transactionItemSchema],
    subTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
    },
    serviceCharge: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    grandTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Cash', 'Card', 'NetBanking', 'Counter', 'WhatsApp Pay'],
      default: 'UPI',
    },
    paymentStatus: {
      type: String,
      enum: ['Completed', 'Pending', 'Failed', 'Refunded'],
      default: 'Completed',
      index: true,
    },
    referenceId: {
      type: String,
      default: '',
      trim: true,
    },
    settledBy: {
      type: String,
      default: 'Admin Cashier',
      trim: true,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret.transactionId;
        return ret;
      },
    },
  }
);

export const TransactionModel = mongoose.model('Transaction', transactionSchema);
