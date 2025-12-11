import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import Header from '../components/Header';
import { useAuth } from '../AuthContext';
import './Cart.css';

function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  // ==========================================
  // AUTHENTICATION CHECK - Redirect if not logged in
  // ==========================================
  useEffect(() => {
    if (!user) {
      navigate('/login', { 
        state: { 
          from: '/cart',
          message: 'Please login to view your cart' 
        } 
      });
      return;
    }
    fetchCart();
  }, [user, navigate]);

  // ==========================================
  // FETCH CART - Only for authenticated users
  // ==========================================
  const fetchCart = async () => {
    try {
      if (!user || !user._id) {
        console.error("No authenticated user");
        setLoading(false);
        return;
      }
      
      console.log("Fetching cart for authenticated user:", user._id);
      const response = await api.get(`/cart/${user._id}`);
      console.log("Cart data received:", response.data);
      setCart(response.data);
    } catch (err) {
      console.error("Error fetching cart:", err);
      alert('Failed to load cart. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // UPDATE QUANTITY
  // ==========================================
  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    if (!user?._id) {
      alert('Please login to update cart');
      navigate('/login');
      return;
    }
    
    try {
      const response = await api.put(`/cart/${user._id}/items/${itemId}`, {
        quantity: newQuantity
      });
      setCart(response.data);
    } catch (err) {
      console.error("Error updating quantity:", err);
      alert('Failed to update quantity. Please try again.');
    }
  };

  // ==========================================
  // REMOVE ITEM
  // ==========================================
  const removeItem = async (itemId) => {
    if (!user?._id) {
      alert('Please login to remove items');
      navigate('/login');
      return;
    }
    
    try {
      const response = await api.delete(`/cart/${user._id}/items/${itemId}`);
      setCart(response.data);
    } catch (err) {
      console.error("Error removing item:", err);
      alert('Failed to remove item. Please try again.');
    }
  };

  // ==========================================
  // CLEAR CART
  // ==========================================
  const clearCart = async () => {
    if (!window.confirm("Are you sure you want to clear your cart?")) return;
    
    if (!user?._id) {
      alert('Please login to clear cart');
      navigate('/login');
      return;
    }
    
    try {
      const response = await api.delete(`/cart/${user._id}`);
      setCart(response.data);
    } catch (err) {
      console.error("Error clearing cart:", err);
      alert('Failed to clear cart. Please try again.');
    }
  };

  // ==========================================
  // CHECKOUT HANDLER
  // ==========================================
  const handleCheckout = () => {
    if (!user) {
      navigate('/login', { 
        state: { 
          from: '/cart',
          message: 'Please login to checkout' 
        } 
      });
      return;
    }
    
    if (!cart || cart.items.length === 0) {
      alert("Your cart is empty!");
      return;
    }
    
    navigate('/checkout', { state: { cart } });
  };

  // ==========================================
  // LOADING STATE
  // ==========================================
  if (loading) {
    return (
      <div className="cart-page">
        <Header />
        <div className="container">
          <div className="loading">Loading cart...</div>
        </div>
      </div>
    );
  }

  // ==========================================
  // PREVENT RENDERING IF NO USER (safety check)
  // ==========================================
  if (!user) {
    return null;
  }

  // ==========================================
  // CALCULATIONS
  // ==========================================
  const isEmpty = !cart || cart.items.length === 0;
  const deliveryFee = 40;
  const gstRate = 0.05;
  const gstAmount = Math.round(cart?.totalAmount * gstRate || 0);
  const grandTotal = Math.round((cart?.totalAmount || 0) + deliveryFee + gstAmount);

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="cart-page">
      <Header />
      
      <div className="cart-container">
        <div className="cart-header">
          <h1>Shopping Cart</h1>
          {!isEmpty && (
            <button className="clear-cart-btn" onClick={clearCart}>
              Clear Cart
            </button>
          )}
        </div>

        {isEmpty ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some delicious items to get started!</p>
            <button className="browse-btn" onClick={() => navigate('/')}>
              Browse Restaurants
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {cart.items.map((item) => (
                <div key={item._id} className="cart-item">
                  <div className="item-details">
                    <h3 className="item-name">{item.menuItem.name}</h3>
                    <p className="item-restaurant">
                      📍 {item.restaurant.name}
                      {item.restaurant.address && ` - ${item.restaurant.address}`}
                    </p>
                    <p className="item-description">{item.menuItem.description}</p>
                    <p className="item-price">₹{item.menuItem.price}</p>
                  </div>

                  <div className="item-actions">
                    <div className="quantity-controls">
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span className="quantity">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="item-total">
                      ₹{item.menuItem.price * item.quantity}
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() => removeItem(item._id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="summary-card">
                <h2>Order Summary</h2>
                
                <div className="summary-row">
                  <span>Subtotal ({cart.items.length} items)</span>
                  <span>₹{cart.totalAmount}</span>
                </div>

                <div className="summary-row">
                  <span>Delivery Fee</span>
                  <span>₹{deliveryFee}</span>
                </div>

                <div className="summary-row">
                  <span>GST (5%)</span>
                  <span>₹{gstAmount}</span>
                </div>

                <div className="summary-divider"></div>

                <div className="summary-row total">
                  <span>Total</span>
                  <span>₹{grandTotal}</span>
                </div>

                <button className="checkout-btn" onClick={handleCheckout}>
                  Proceed to Checkout
                </button>

                <button className="continue-shopping-btn" onClick={() => navigate('/')}>
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;