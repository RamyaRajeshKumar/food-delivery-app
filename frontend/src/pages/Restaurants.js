const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  category: String,
});

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  address: { type: String, required: true },
  cuisine: { type: String, index: true },
  rating: { type: Number, default: 0 },
  cost: String, // e.g., "₹₹"
  menu: [menuItemSchema],
  // Geospatial field for location-based searches
  location: {
    type: {
      type: String,
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  }
}, { timestamps: true });

// Create a 2dsphere index for geospatial queries
restaurantSchema.index({ location: '2dsphere' });

module.exports = mongoose.models.Restaurant || mongoose.model('Restaurant', restaurantSchema);