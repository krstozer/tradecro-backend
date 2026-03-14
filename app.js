{
  "name": "tradecro-backend",
  "version": "1.0.0",
  "description": "TradeCRO - CRONIMET internal trading platform API",
  "main": "src/index.js",
  "scripts": {
    "start":   "node src/index.js",
    "dev":     "nodemon src/index.js",
    "test":    "mocha --recursive --timeout 10000 --exit 'tests/**/*.test.js'",
    "test:unit": "mocha --recursive --timeout 5000 --exit 'tests/unit/**/*.test.js'",
    "test:integration": "mocha --recursive --timeout 15000 --exit 'tests/integration/**/*.test.js'"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "express": "^4.18.2",
    "express-validator": "^7.0.1",
    "express-rate-limit": "^7.2.0",
    "helmet": "^7.1.0",
    "xss-clean": "^0.1.4",
    "hpp": "^0.2.3",
    "swagger-ui-express": "^5.0.0",
    "swagger-jsdoc":      "^6.2.8",
    "winston":                 "^3.11.0",
    "winston-daily-rotate-file": "^4.7.1",
    "@sentry/node":            "^7.101.0",
    "@sentry/profiling-node":  "^1.3.5",
    "jsonwebtoken": "^9.0.0",
    "multer": "^1.4.5-lts.1",
    "multer-s3": "^3.0.1",
    "pg": "^8.11.0",
    "sequelize": "^6.32.1",
    "winston": "^3.9.0",
    "@aws-sdk/client-s3": "^3.370.0",
    "firebase-admin": "^12.0.0"
  },
  "devDependencies": {
    "mocha":     "^10.3.0",
    "chai":      "^4.4.1",
    "supertest": "^6.3.4",
    "sinon":     "^17.0.1",
    "nodemon":   "^3.0.1"
  }
}
