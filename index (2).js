const { sequelize } = require('../config/database');
const User              = require('./user.model');
const Post              = require('./post.model');
const Feedback          = require('./feedback.model');
const TraderPreference  = require('./traderPreference.model');
const DeviceToken       = require('./deviceToken.model');

// User <-> User (supplier linked to trader)
User.belongsTo(User, { as: 'linkedTrader', foreignKey: 'linkedTraderId' });
User.hasMany(User,   { as: 'suppliers',    foreignKey: 'linkedTraderId' });

// Post belongs to a supplier (User)
Post.belongsTo(User, { as: 'supplier',     foreignKey: 'supplierId' });
User.hasMany(Post,   { as: 'posts',        foreignKey: 'supplierId' });

// Feedback on a Post by a Trader
Feedback.belongsTo(Post, { foreignKey: 'postId' });
Feedback.belongsTo(User, { as: 'trader', foreignKey: 'traderId' });
Post.hasMany(Feedback,   { foreignKey: 'postId' });

// Trader preferences
TraderPreference.belongsTo(User, { as: 'trader', foreignKey: 'traderId' });
User.hasOne(TraderPreference,    { as: 'preferences', foreignKey: 'traderId' });

// Device tokens
DeviceToken.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(DeviceToken,   { as: 'deviceTokens', foreignKey: 'userId' });

module.exports = { sequelize, User, Post, Feedback, TraderPreference, DeviceToken };
