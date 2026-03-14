const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// Stores explicit preferences set by a trader (used as strong matching signals)
const TraderPreference = sequelize.define('TraderPreference', {
  id:        { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  traderId:  { type: DataTypes.UUID, allowNull: false },
  materials: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] }, // e.g. ['HMS1', 'Copper', 'Aluminum']
  countries: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] }, // e.g. ['Turkey', 'Germany']
}, { tableName: 'trader_preferences', underscored: true });

module.exports = TraderPreference;
