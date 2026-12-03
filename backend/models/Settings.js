import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      default: 'Gourmet Feast',
      trim: true,
    },
    logo: {
      type: String,
      default: '',
    },
    restaurantName: {
      type: String,
      default: 'Gourmet Feast Bistro',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Fresh Flavors, Memorable Moments',
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: '919498501925',
      trim: true,
    },
    currencySymbol: {
      type: String,
      default: '₹',
    },
    taxRate: {
      type: Number,
      default: 5,
    },
    serviceCharge: {
      type: Number,
      default: 20,
    },
    tableCount: {
      type: Number,
      default: 20,
    },
    address: {
      type: String,
      default: '124 Park Avenue, Food Street, City Center',
    },
    openingHours: {
      type: String,
      default: '11:00 AM - 11:30 PM',
    },
    upiId: {
      type: String,
      default: 'gourmetfeast@upi',
    },
    googleMapsApiKey: {
      type: String,
      default: '',
    },
    isTakingOrders: {
      type: Boolean,
      default: true,
    },
    enableTakeaway: {
      type: Boolean,
      default: true,
    },
    enableDineIn: {
      type: Boolean,
      default: true,
    },
    enableDelivery: {
      type: Boolean,
      default: true,
    },
    otpAuthEnabled: {
      type: Boolean,
      default: true,
    },
    requireLoginOnStart: {
      type: Boolean,
      default: true,
    },
    showCustomerName: {
      type: Boolean,
      default: true,
    },
    requireCustomerName: {
      type: Boolean,
      default: false,
    },
    requireCustomerPhone: {
      type: Boolean,
      default: true,
    },
    requireDeliveryAddress: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const SettingsModel = mongoose.model('Settings', settingsSchema);
