import { CategoryModel } from '../models/Category.js';
import { isConnectedToMongo } from '../config/database.js';

let inMemoryCategories = [
  { id: 'all', name: 'All Dishes', icon: '🍽️', sortOrder: 0 },
  { id: 'starters', name: 'Starters & Bites', icon: '🥟', sortOrder: 1 },
  { id: 'pizzas', name: 'Artisan Pizzas', icon: '🍕', sortOrder: 2 },
  { id: 'burgers', name: 'Gourmet Burgers', icon: '🍔', sortOrder: 3 },
  { id: 'mains', name: 'Main Course', icon: '🍲', sortOrder: 4 },
  { id: 'beverages', name: 'Beverages & Mocktails', icon: '🍹', sortOrder: 5 },
  { id: 'desserts', name: 'Desserts & Bakes', icon: '🍰', sortOrder: 6 },
];

export const getCategories = async (req, res) => {
  try {
    if (isConnectedToMongo) {
      const cats = await CategoryModel.find().sort({ sortOrder: 1 });
      return res.json(cats);
    }
    res.json(inMemoryCategories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const saveCategories = async (req, res) => {
  try {
    if (isConnectedToMongo) {
      await CategoryModel.deleteMany({});
      const created = await CategoryModel.insertMany(req.body);
      return res.json(created);
    }
    inMemoryCategories = req.body;
    res.json(inMemoryCategories);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
