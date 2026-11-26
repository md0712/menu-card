import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { AdminModel } from '../models/Admin.js';
import { isConnectedToMongo } from '../config/database.js';

export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    let isValid = false;
    let userRecord = null;

    if (isConnectedToMongo) {
      const admin = await AdminModel.findOne({ username });
      if (admin && (await admin.comparePassword(password))) {
        isValid = true;
        userRecord = { username: admin.username, role: admin.role };
      }
    }

    // Demo fallback check
    if (!isValid && username === 'admin' && password === 'admin123') {
      isValid = true;
      userRecord = { username: 'admin', role: 'Restaurant Manager' };
    }

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { username: userRecord.username, role: userRecord.role },
      process.env.JWT_SECRET || 'super_secret_digital_menu_jwt_key',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: userRecord,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
