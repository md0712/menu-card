import { MenuModel } from '../models/Menu.js';
import { isConnectedToMongo } from '../config/database.js';

let inMemoryMenu = [
  {
    id: 'm1',
    name: 'Truffle Mushroom Pizza',
    category: 'pizzas',
    price: 349,
    isVeg: true,
    rating: 4.8,
    reviews: 124,
    description: 'Crispy sourdough base topped with roasted wild mushrooms and truffle oil.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    badge: "Chef's Choice",
    available: true,
    spicy: false,
  },
  {
    id: 'm2',
    name: 'Peri-Peri Smoked Burger',
    category: 'burgers',
    price: 269,
    isVeg: false,
    rating: 4.7,
    reviews: 98,
    description: 'Grilled chicken patty with smoked cheddar, caramelized onions, and peri-peri glaze.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    badge: 'Popular',
    available: true,
    spicy: true,
  }
];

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
