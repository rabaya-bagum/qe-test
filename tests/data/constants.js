'use strict';

const USERS = {
  CUSTOMER: { id: 'user-123', email: 'customer@example.com', password: 'secret' },
  ADMIN:    { id: 'user-admin', email: 'admin@example.com', password: 'secret' },
};

const PRODUCTS = {
  KEYBOARD:   'sku-123',
  DOCK:       'sku-456',
  HEADPHONES: 'sku-789',
};

const ORDERS = {
  EXISTING_ID: '12345',
};

const ADDRESSES = {
  TORONTO: {
    name:       'Test User',
    street:     '123 Main St',
    city:       'Toronto',
    province:   'ON',
    postalCode: 'M5V3A8',
    country:    'CA',
  },
};

module.exports = { USERS, PRODUCTS, ORDERS, ADDRESSES };
