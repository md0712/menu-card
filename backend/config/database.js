import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Default initial datasets for auto-seeding
const DEFAULT_CATEGORIES = [
  { id: 'all', name: 'All Dishes', icon: '🍽️', sortOrder: 0 },
  { id: 'starters', name: 'Starters & Bites', icon: '🥟', sortOrder: 1 },
  { id: 'pizzas', name: 'Artisan Pizzas', icon: '🍕', sortOrder: 2 },
  { id: 'burgers', name: 'Gourmet Burgers', icon: '🍔', sortOrder: 3 },
  { id: 'mains', name: 'Main Course', icon: '🍲', sortOrder: 4 },
  { id: 'beverages', name: 'Beverages & Mocktails', icon: '🍹', sortOrder: 5 },
  { id: 'desserts', name: 'Desserts & Bakes', icon: '🍰', sortOrder: 6 },
];

const DEFAULT_MENU = [];

export let isConnectedToMongo = false;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/digital_menu';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    isConnectedToMongo = true;
    console.log(`🌿 MongoDB Connected: ${conn.connection.host}`);
    await autoSeedDatabase();
  } catch (error) {
    isConnectedToMongo = false;
    console.warn(`⚠️ MongoDB connection unavailable (${error.message}).`);
    console.log(`⚡ Seamless fallback mode active: High-performance memory datastore running.`);
  }
};

async function autoSeedDatabase() {
  try {
    const { MenuModel } = await import('../models/Menu.js');
    const { CategoryModel } = await import('../models/Category.js');
    const { SettingsModel } = await import('../models/Settings.js');
    const { AdminModel } = await import('../models/Admin.js');

    // Seed Categories if empty
    const catCount = await CategoryModel.countDocuments();
    if (catCount === 0) {
      console.log('🌱 Seeding default food categories to MongoDB...');
      await CategoryModel.insertMany(DEFAULT_CATEGORIES);
    }

    // Seed Settings if empty
    const settingsCount = await SettingsModel.countDocuments();
    if (settingsCount === 0) {
      console.log('🌱 Initializing restaurant default settings in MongoDB...');
      await SettingsModel.create({
        restaurantName: 'Gourmet Feast Bistro',
        tagline: 'Fresh Flavors, Memorable Moments',
        whatsappNumber: process.env.WHATSAPP_PHONE || '919498501925',
        currencySymbol: '₹',
        taxRate: 5,
        serviceCharge: 20,
        tableCount: 20,
        address: '124 Park Avenue, Food Street, City Center',
        openingHours: '11:00 AM - 11:30 PM',
        upiId: 'gourmetfeast@upi',
        isTakingOrders: true
      });
    }

    // Seed Admin if empty
    const adminCount = await AdminModel.countDocuments();
    if (adminCount === 0) {
      console.log('🌱 Creating default admin account in MongoDB (admin / admin123)...');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await AdminModel.create({
        username: 'admin',
        email: 'admin@gourmetfeast.com',
        password: hashedPassword,
        role: 'admin'
      });
    }
  } catch (err) {
    console.warn('Seeding notice:', err.message);
  }
}
