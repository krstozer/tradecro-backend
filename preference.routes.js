const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id:             { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email:          { type: DataTypes.STRING, allowNull: false, unique: true },
  passwordHash:   { type: DataTypes.STRING, allowNull: false },
  role:           { type: DataTypes.ENUM('supplier', 'trader', 'admin'), allowNull: false },
  companyName:    { type: DataTypes.STRING },
  country:        { type: DataTypes.STRING },
  isActive:       { type: DataTypes.BOOLEAN, defaultValue: false }, // Admin must activate
  linkedTraderId: { type: DataTypes.UUID, allowNull: true },        // Supplier → Trader link
}, { tableName: 'users', underscored: true });

module.exports = User;
