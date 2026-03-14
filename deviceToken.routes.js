const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Feedback = sequelize.define('Feedback', {
  id:      { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  postId:  { type: DataTypes.UUID, allowNull: false },
  traderId:{ type: DataTypes.UUID, allowNull: false },
  type:    { type: DataTypes.ENUM('interest', 'question'), allowNull: false },
  message: { type: DataTypes.TEXT },
}, { tableName: 'feedbacks', underscored: true });

module.exports = Feedback;
