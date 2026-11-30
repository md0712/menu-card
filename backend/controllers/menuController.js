import { MenuModel } from '../models/Menu.js';
import { isConnectedToMongo } from '../config/database.js';

let inMemoryMenu = [];

export const getMenuItems = async (req, res) => {
  try {
    if (isConnectedToMongo) {
      const items = await MenuModel.find().sort({ createdAt: -1 });
      return res.json(items);
    }
    res.json(inMemoryMenu);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addMenuItem = async (req, res) => {
  try {
    if (isConnectedToMongo) {
      const item = await MenuModel.create(req.body);
      return res.status(201).json(item);
    }
    const item = { ...req.body, id: 'm_' + Date.now() };
    inMemoryMenu.unshift(item);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (isConnectedToMongo) {
      const updated = await MenuModel.findByIdAndUpdate(id, req.body, { new: true });
      if (updated) return res.json(updated);
    }
    const index = inMemoryMenu.findIndex((i) => i.id === id);
    if (index !== -1) {
      inMemoryMenu[index] = { ...inMemoryMenu[index], ...req.body };
      return res.json(inMemoryMenu[index]);
    }
    res.status(404).json({ error: 'Item not found' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (isConnectedToMongo) {
      await MenuModel.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Item deleted' });
    }
    inMemoryMenu = inMemoryMenu.filter((i) => i.id !== id);
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
