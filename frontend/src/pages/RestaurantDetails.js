import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import Header from '../components/Header';
import { useAuth } from '../AuthContext';
import './RestaurantDetails.css';

function RestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [addingToCart, setAddingToCart] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [successItemName, setSuccessItemName] = useState('');
  const [cartItems, setCartItems] = useState({});

  // Wrap fetchRestaurant in useCallback to avoid dependency issues
  const fetchRestaurant = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/restaurants/${id}`);
      setRestaurant(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch restaurant details. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]); // Add id as dependency

  useEffect(() => {
    fetchRestaurant();
  }, [fetchRestaurant]); // Now fetchRestaurant is stable due to useCallback

  const handleAddToCart = async (menuItem) => {
    if (!user || !user._id) {
      navigate('/login', {
        state: {
          from: `/restaurant/${id}`,
          message: 'Please login to add items to cart'
        }
      });
      return;
    }

    setAddingToCart(menuItem.name);
    
    try {
      // Remove unused 'response' variable by not assigning it
      await api.post(`/cart/${user._id}/items`, {
        menuItem: {
          name: menuItem.name,
          price: menuItem.price,
          description: menuItem.description
        },
        quantity: 1,
        restaurant: {
          id: restaurant._id,
          name: restaurant.name,
          address: restaurant.address
        }
      });

      // Update local cart state
      setCartItems(prev => ({
        ...prev,
        [menuItem.name]: (prev[menuItem.name] || 0) + 1
      }));

      setSuccessItemName(menuItem.name);
      setShowSuccessMessage(true);
      
      setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);

    } catch (error) {
      console.error("Error adding to cart:", error);
      
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        navigate('/login');
      } else {
        alert('❌ Failed to add item to cart. Please try again.');
      }
    } finally {
      setAddingToCart(null);
    }
  };

  const getItemQuantity = (itemName) => {
    return cartItems[itemName] || 0;
  };

  const incrementQuantity = (menuItem) => {
    setCartItems(prev => ({
      ...prev,
      [menuItem.name]: (prev[menuItem.name] || 0) + 1
    }));
  };

  const decrementQuantity = (menuItem) => {
    setCartItems(prev => {
      const currentQty = prev[menuItem.name] || 0;
      if (currentQty <= 1) {
        const newCart = { ...prev };
        delete newCart[menuItem.name];
        return newCart;
      }
      return {
        ...prev,
        [menuItem.name]: currentQty - 1
      };
    });
  };

  // Calculate total items in cart
  const getTotalCartItems = () => {
    return Object.values(cartItems).reduce((total, qty) => total + qty, 0);
  };

  // Calculate total price
  const getTotalPrice = () => {
    if (!restaurant?.menu) return 0;
    return restaurant.menu.reduce((total, item) => {
      const qty = cartItems[item.name] || 0;
      return total + (item.price * qty);
    }, 0);
  };

  // Get unique menu categories
  const getMenuCategories = () => {
    if (!restaurant?.menu) return [];
    const categories = restaurant.menu.map(item => item.category || 'Main Course');
    return [...new Set(categories)];
  };

  // Get items by category
  const getItemsByCategory = (category) => {
    if (!restaurant?.menu) return [];
    return restaurant.menu.filter(item => 
      (item.category || 'Main Course') === category
    );
  };

  // Mock phone number
  const getRestaurantPhone = () => {
    return '+91 45352 465';
  };

  // Render rating stars
  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="star filled">⭐</span>);
    }
    
    const emptyStars = 5 - fullStars;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star">☆</span>);
    }
    
    return stars;
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="restaurant-details-page">
          <div className="container my-5 text-center">
            <div className="loading-container">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading restaurant details...</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !restaurant) {
    return (
      <>
        <Header />
        <div className="restaurant-details-page">
          <div className="container my-5">
            <div className="alert alert-danger">
              {error || 'Restaurant not found.'}
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              Go Back Home
            </button>
          </div>
        </div>
      </>
    );
  }

  const menuCategories = getMenuCategories();
  const totalCartItems = getTotalCartItems();
  const totalPrice = getTotalPrice();

  return (
    <>
      <Header />
      
      {/* Success Message */}
      {showSuccessMessage && (
        <div className="success-toast">
          ✅ {successItemName} added to cart!
        </div>
      )}

      <div className="restaurant-details-page">
        {/* Restaurant Header */}
        <div className="restaurant-hero">
          <div className="container">
            <div className="restaurant-hero-content">
              <div className="restaurant-info">
                <h1>{restaurant.name}</h1>
                <div className="restaurant-meta">
                  <span className="cuisine">{restaurant.cuisine}</span>
                  <div className="rating">
                    {renderRatingStars(restaurant.rating)}
                    <span>({restaurant.rating})</span>
                  </div>
                  <span className="cost">{restaurant.cost}</span>
                </div>
                <p className="address">📍 {restaurant.address}</p>
              </div>
              
              <div className="hero-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => navigate('/')}
                >
                  ← Back
                </button>
                <button 
                  className="btn btn-primary place-order-btn"
                  onClick={() => setShowMenuModal(true)}
                >
                  🛒 Place Online Order
                  {totalCartItems > 0 && (
                    <span className="cart-badge">{totalCartItems}</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          {/* Tab Navigation */}
          <div className="restaurant-tabs">
            <button 
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`tab-btn ${activeTab === 'contact' ? 'active' : ''}`}
              onClick={() => setActiveTab('contact')}
            >
              Contact
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'overview' && (
              <div className="overview-tab">
                <h3>About this place</h3>
                <div className="overview-grid">
                  <div className="overview-item">
                    <strong>Cuisine</strong>
                    <span>{restaurant.cuisine}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Average Cost</strong>
                    <span>₹300 for two people (approx.)</span>
                  </div>
                  <div className="overview-item">
                    <strong>Menu Type</strong>
                    <span>{restaurant.menu?.length ? `${restaurant.menu.length} items available` : 'No menu available'}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Rating</strong>
                    <span className="rating-display">
                      {renderRatingStars(restaurant.rating)}
                      {restaurant.rating}/5
                    </span>
                  </div>
                </div>
                
                {restaurant.menu && restaurant.menu.length > 0 && (
                  <div className="menu-preview">
                    <h4>Popular Items</h4>
                    <div className="popular-items">
                      {restaurant.menu.slice(0, 3).map((item, index) => (
                        <div key={index} className="popular-item">
                          <span className="item-name">{item.name}</span>
                          <span className="item-price">₹{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="contact-tab">
                <h3>Contact Information</h3>
                <div className="contact-grid">
                  <div className="contact-item">
                    <div className="contact-icon">📞</div>
                    <div className="contact-details">
                      <strong>Phone Number</strong>
                      <span>{getRestaurantPhone()}</span>
                    </div>
                  </div>
                  <div className="contact-item">
                    <div className="contact-icon">📍</div>
                    <div className="contact-details">
                      <strong>Address</strong>
                      <span>{restaurant.address}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Menu Modal */}
        {showMenuModal && (
          <div className="menu-modal-overlay">
            <div className="menu-modal">
              <div className="modal-header">
                <h2>{restaurant.name} - Menu</h2>
                <button 
                  className="close-btn"
                  onClick={() => setShowMenuModal(false)}
                >
                  ×
                </button>
              </div>
              
              <div className="modal-content">
                {menuCategories.length > 0 ? (
                  menuCategories.map(category => (
                    <div key={category} className="menu-category">
                      <h3 className="category-title">{category}</h3>
                      <div className="category-items">
                        {getItemsByCategory(category).map((item, index) => (
                          <div key={index} className="menu-item">
                            <div className="item-info">
                              <h4 className="item-name">{item.name}</h4>
                              <p className="item-description">
                                {item.description || 'Delicious item from our menu'}
                              </p>
                              <span className="item-price">₹{item.price}</span>
                            </div>
                            <div className="item-actions">
                              {getItemQuantity(item.name) > 0 ? (
                                <div className="quantity-controls">
                                  <button 
                                    className="qty-btn"
                                    onClick={() => decrementQuantity(item)}
                                  >
                                    -
                                  </button>
                                  <span className="quantity">{getItemQuantity(item.name)}</span>
                                  <button 
                                    className="qty-btn"
                                    onClick={() => incrementQuantity(item)}
                                  >
                                    +
                                  </button>
                                </div>
                              ) : (
                                <button
                                  className="add-btn"
                                  onClick={() => handleAddToCart(item)}
                                  disabled={addingToCart === item.name}
                                >
                                  {addingToCart === item.name ? (
                                    <span className="spinner"></span>
                                  ) : (
                                    'ADD'
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-menu">
                    <p>No menu items available.</p>
                  </div>
                )}
              </div>

              {/* Cart Summary */}
              {totalCartItems > 0 && (
                <div className="cart-summary">
                  <div className="summary-details">
                    <span className="total-items">{totalCartItems} items</span>
                    <span className="total-price">₹{totalPrice}</span>
                  </div>
                  <button 
                    className="btn btn-primary checkout-btn"
                    onClick={() => navigate('/cart')}
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default RestaurantDetails;