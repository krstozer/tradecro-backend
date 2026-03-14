const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Post = sequelize.define('Post', {
  id:           { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type:         { type: DataTypes.ENUM('offer', 'request'), allowNull: false },
  status:       { type: DataTypes.ENUM('pending', 'approved', 'rejected', 'closed'), defaultValue: 'pending' },
  material:     { type: DataTypes.STRING, allowNull: false },
  quantity:     { type: DataTypes.FLOAT, allowNull: false },
  unit:         { type: DataTypes.STRING, defaultValue: 'MT' },  // Metric Tons
  country:      { type: DataTypes.STRING, allowNull: false },
  description:  { type: DataTypes.TEXT },
  photos:       { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] }, // S3 URLs
  supplierId:   { type: DataTypes.UUID, allowNull: true },   // null when post is created by a trader
  authorRole:   { type: DataTypes.ENUM('supplier', 'trader'), allowNull: false, defaultValue: 'supplier' },
}, { tableName: 'posts', underscored: true });

module.exports = Post;
