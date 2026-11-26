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

const DEFAULT_MENU = [
  {
    name: 'Truffle Mushroom Pizza',
    category: 'pizzas',
    price: 349,
    isVeg: true,
    rating: 4.8,
    reviews: 124,
    description: 'Crispy sourdough base topped with roasted wild mushrooms, truffle oil drizzle, and fresh mozzarella.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    badge: "Chef's Choice",
    available: true,
    spicy: false,
  },
  {
    name: 'Peri-Peri Smoked Burger',
    category: 'burgers',
    price: 269,
    isVeg: false,
    rating: 4.7,
    reviews: 98,
    description: 'Juicy grilled chicken patty layered with smoked cheddar, caramelized onions, and fiery peri-peri glaze.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    badge: 'Popular',
    available: true,
    spicy: true,
  },
  {
    name: 'Crispy Paneer Loaded Sliders',
    category: 'burgers',
    price: 229,
    isVeg: true,
    rating: 4.6,
    reviews: 80,
    description: 'Panko crumb fried cottage cheese, tangy mint mayo, and pickled slaw in toasted brioche buns.',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
    badge: 'Trending',
    available: true,
    spicy: false,
  },
  {
    name: 'Signature Butter Chicken Biryani',
    category: 'mains',
    price: 399,
    isVeg: false,
    rating: 4.9,
    reviews: 210,
    description: 'Dum-cooked long grain aromatic basmati rice layered with rich makhani gravy and tender roasted chicken.',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    badge: 'Best Seller',
    available: true,
    spicy: true,
  },
  {
    name: 'Stuffed Garlic Cheese Rolls',
    category: 'starters',
    price: 189,
    isVeg: true,
    rating: 4.5,
    reviews: 64,
    description: 'Warm freshly baked dough rolls overflowing with melted mozzarella, roasted garlic butter, and Italian herbs.',
    image: 'https://images.unsplash.com/photo-1619895092538-128341789043?auto=format&fit=crop&w=600&q=80',
    badge: 'Hot Seller',
    available: true,
    spicy: false,
  },
  {
    name: 'Fiery Crispy Wings (6 pcs)',
    category: 'starters',
    price: 279,
    isVeg: false,
    rating: 4.7,
    reviews: 142,
    description: 'Crispy glazed wings tossed in smoked buffalo sauce, served with creamy blue cheese dip.',
    image: 'https://images.unsplash.com/photo-1527477378378-43d9a1188151?auto=format&fit=crop&w=600&q=80',
    badge: 'Spicy',
    available: true,
    spicy: true,
  },
  {
    name: 'Sunset Mango Passion Mojito',
    category: 'beverages',
    price: 159,
    isVeg: true,
    rating: 4.8,
    reviews: 77,
    description: 'Chilled sparkling drink infused with ripe Alfonso mango pulp, fresh mint sprigs, lime, and passion fruit syrup.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
    badge: 'Refreshing',
    available: true,
    spicy: false,
  },
  {
    name: 'Molten Belgian Chocolate Lava',
    category: 'desserts',
    price: 199,
    isVeg: true,
    rating: 4.9,
    reviews: 188,
    description: 'Decadent dark chocolate sponge with a warm oozing chocolate ganache center, served with vanilla bean ice cream.',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
    badge: "Chef's Choice",
    available: true,
    spicy: false,
  }
];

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

    // Seed Menu if empty
    const menuCount = await MenuModel.countDocuments();
    if (menuCount === 0) {
      console.log('🌱 Seeding initial restaurant menu items to MongoDB...');
      await MenuModel.insertMany(DEFAULT_MENU);
    }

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
