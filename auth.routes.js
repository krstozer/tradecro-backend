// src/models/deviceToken.model.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// Stores push notification tokens for each user device.
// One user can have multiple devices (phone + tablet etc.)
const DeviceToken = sequelize.define('DeviceToken', {
  id:        { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId:    { type: DataTypes.UUID, allowNull: false },
  token:     { type: DataTypes.STRING(512), allowNull: false },
  platform:  { type: DataTypes.ENUM('ios', 'android'), allowNull: false },
  isActive:  { type: DataTypes.BOOLEAN, defaultValue: true },
}, {
  tableName: 'device_tokens',
  underscored: true,
  indexes: [
    { unique: true, fields: ['token'] },           // one record per device
    { fields: ['user_id', 'is_active'] },           // fast lookup per user
  ],
});

module.exports = DeviceToken;
