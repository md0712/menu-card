import { CategoryModel } from '../models/Category.js';
import { isConnectedToMongo } from '../config/database.js';

let inMemoryCategories = [
  { id: 'all', name: 'All Dishes', sortOrder: 0 },
  { id: 'starters', name: 'Starters & Bites', sortOrder: 1 },
  { id: 'pizzas', name: 'Artisan Pizzas', sortOrder: 2 },
  { id: 'burgers', name: 'Gourmet Burgers', sortOrder: 3 },
  { id: 'mains', name: 'Main Course', sortOrder: 4 },
  { id: 'beverages', name: 'Beverages & Mocktails', sortOrder: 5 },
  { id: 'desserts', name: 'Desserts & Bakes', sortOrder: 6 },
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
