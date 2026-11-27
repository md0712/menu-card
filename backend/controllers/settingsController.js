import { SettingsModel } from '../models/Settings.js';
import { isConnectedToMongo } from '../config/database.js';

let inMemorySettings = {
  shopName: 'The Wowffles',
  logo: '/the-wowffles-logo.jpg',
  restaurantName: 'The Wowffles',
  tagline: 'WAFFLES • PANCAKES • BOWL CAKES • MORE',
  whatsappNumber: '919498501925',
  currencySymbol: '₹',
  taxRate: 5,
  serviceCharge: 20,
  tableCount: 20,
  address: '124 Park Avenue, Food Street, City Center',
  openingHours: '11:00 AM - 11:30 PM',
  upiId: 'thewowffles@upi',
  isTakingOrders: true,
};

export const getSettings = async (req, res) => {
  try {
    if (isConnectedToMongo) {
      let settings = await SettingsModel.findOne();
      if (!settings) {
        settings = await SettingsModel.create(inMemorySettings);
      }
      return res.json(settings);
    }
    res.json(inMemorySettings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    if (isConnectedToMongo) {
      const updated = await SettingsModel.findOneAndUpdate({}, req.body, {
        new: true,
        upsert: true,
      });
      return res.json(updated);
    }
    inMemorySettings = { ...inMemorySettings, ...req.body };
    res.json(inMemorySettings);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
