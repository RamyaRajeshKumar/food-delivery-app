import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Header from '../components/Header';
import api from '../api';
import { useAuth } from '../AuthContext';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateProfile } = useAuth();
  
  // Handle initial section from navigation state
  const initialSection = location.state?.activeSection || 'personal-info';
  const [activeSection, setActiveSection] = useState(initialSection);
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [fetchError, setFetchError] = useState('');
  
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });

  // ==========================================
  // SECURITY CHECK: Redirect if not logged in
  // ==========================================
  useEffect(() => {
    if (!user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  // ==========================================
  // LOAD USER DATA AND FETCH ORDERS
  // ==========================================
  useEffect(() => {
    if (user && user._id) {
      console.log("User loaded in Profile:", user._id);
      
      // Update profile data
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        pincode: user.pincode || ''
      });
      
      // Fetch orders with a slight delay to ensure user is fully loaded
      setTimeout(() => {
        fetchOrders();
      }, 100);
    }
  }, [user]);

  // ==========================================
  // MANUAL REFRESH BUTTON
  // ==========================================
  const handleRefreshOrders = () => {
    setLoading(true);
    setFetchError('');
    fetchOrders();
  };

  // ==========================================
  // FETCH USER-SPECIFIC ORDERS
  // ==========================================
  const fetchOrders = async () => {
    try {
      // Ensure user is authenticated and has _id
      if (!user || !user._id) {
        console.error("No authenticated user or user._id missing");
        setOrders([]);
        setLoading(false);
        setFetchError('User not authenticated');
        return;
      }
      
      console.log("Fetching orders for user ID:", user._id);
      
      // Send userId as query parameter
      const response = await api.get(`/orders/user-orders?userId=${user._id}`);
      
      console.log("Orders API response:", response.data);
      
      if (response.data && Array.isArray(response.data.orders)) {
        console.log(`Successfully fetched ${response.data.orders.length} orders`);
        setOrders(response.data.orders);
        setFetchError('');
      } else {
        console.warn("Unexpected response format:", response.data);
        setOrders([]);
        setFetchError('Unexpected response format');
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      console.error("Error response:", err.response?.data);
      
      // Handle authentication errors
      if (err.response?.status === 401) {
        alert('Session expired. Please login again.');
        navigate('/login');
      } else if (err.response?.status === 400) {
        setFetchError('Invalid user ID');
      } else {
        setFetchError(err.response?.data?.message || 'Failed to load orders');
      }
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // PROFILE UPDATE
  // ==========================================
  const handleInputChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    
    try {
      await updateProfile(profileData);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error("Error updating profile:", err);
      alert('Error updating profile. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  // ==========================================
  // ORDER ACTIONS
  // ==========================================
  const handleViewOrder = (orderId) => {
    navigate(`/order-details/${orderId}`);
  };

  const handleReorder = async (order) => {
    if (!user?._id) {
      alert('Please login to reorder');
      navigate('/login');
      return;
    }

    if (!window.confirm('Add all items from this order to cart?')) return;
    
    try {
      // Clear existing cart
      await api.delete(`/cart/${user._id}`);
      
      // Add each item from the order to cart
      for (const item of order.items) {
        await api.post(`/cart/${user._id}/items`, {
          menuItem: {
            name: item.menuItem.name,
            price: item.menuItem.price,
            description: item.menuItem.description
          },
          quantity: item.quantity,
          restaurant: {
            id: item.restaurant.id,
            name: item.restaurant.name,
            address: item.restaurant.address
          }
        });
      }
      
      alert('Items added to cart successfully!');
      navigate('/cart');
    } catch (err) {
      console.error("Error reordering:", err);
      alert('Error adding items to cart. Please try again.');
    }
  };

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================
  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not available';
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'delivered': { class: 'status-delivered', text: 'Delivered' },
      'pending': { class: 'status-pending', text: 'Preparing' },
      'cancelled': { class: 'status-cancelled', text: 'Cancelled' },
      'out_for_delivery': { class: 'status-pending', text: 'Out for Delivery' },
      'confirmed': { class: 'status-pending', text: 'Confirmed' },
      'preparing': { class: 'status-pending', text: 'Preparing' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <span className={`order-status ${config.class}`}>{config.text}</span>;
  };

  // ==========================================
  // PREVENT RENDERING IF NO USER
  // ==========================================
  if (!user) return null;

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="profile-page">
      <Header />
      
      <div className="profile-container">
        <div className="profile-header">
          <h1>My Profile</h1>
          <p className="text-muted">User ID: {user._id}</p>
        </div>

        <div className="profile-content">
          {/* Sidebar */}
          <div className="profile-sidebar">
            <div className="user-avatar">
              <div className="avatar-circle">
                {getInitials(user?.name)}
              </div>
              <h3>{user?.name || 'User'}</h3>
              <p>{user?.email || ''}</p>
            </div>

            <ul className="profile-nav">
              <li>
                <button 
                  className={activeSection === 'personal-info' ? 'active' : ''}
                  onClick={() => setActiveSection('personal-info')}
                >
                  👤 Personal Information
                </button>
              </li>
              <li>
                <button 
                  className={activeSection === 'order-history' ? 'active' : ''}
                  onClick={() => setActiveSection('order-history')}
                >
                  📦 Order History
                </button>
              </li>
              <li>
                <button 
                  className={activeSection === 'addresses' ? 'active' : ''}
                  onClick={() => setActiveSection('addresses')}
                >
                  📍 Saved Addresses
                </button>
              </li>
            </ul>
          </div>

          {/* Main Content */}
          <div className="profile-main">
            {/* Personal Information Section */}
            {activeSection === 'personal-info' && (
              <div className="profile-section">
                <h2>Personal Information</h2>
                
                <div className="form-container">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={profileData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        value={profileData.email}
                        onChange={handleInputChange}
                        required
                        disabled
                      />
                      <small className="text-muted">Email cannot be changed</small>
                    </div>

                    <div className="form-group">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        className="form-control"
                        value={profileData.phone}
                        onChange={handleInputChange}
                        placeholder="10 digit mobile number"
                        pattern="[0-9]{10}"
                        maxLength="10"
                      />
                    </div>

                    <div className="form-group">
                      <label>Address</label>
                      <textarea
                        name="address"
                        className="form-control"
                        value={profileData.address}
                        onChange={handleInputChange}
                        rows="3"
                        placeholder="House No., Building Name, Street"
                      ></textarea>
                    </div>

                    <div className="form-group">
                      <label>City</label>
                      <input
                        type="text"
                        name="city"
                        className="form-control"
                        value={profileData.city}
                        onChange={handleInputChange}
                        placeholder="Enter your city"
                      />
                    </div>

                    <div className="form-group">
                      <label>Pincode</label>
                      <input
                        type="text"
                        name="pincode"
                        className="form-control"
                        value={profileData.pincode}
                        onChange={handleInputChange}
                        maxLength="6"
                        pattern="[0-9]{6}"
                        placeholder="6 digit pincode"
                      />
                    </div>
                  </div>

                  <button 
                    type="button"
                    className="btn-primary"
                    onClick={handleProfileUpdate}
                    disabled={updating}
                  >
                    {updating ? 'Updating...' : 'Update Profile'}
                  </button>
                </div>
              </div>
            )}

            {/* Order History Section */}
            {activeSection === 'order-history' && (
              <div className="profile-section">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2>Order History</h2>
                  <button 
                    className="btn btn-sm btn-outline-primary"
                    onClick={handleRefreshOrders}
                    disabled={loading}
                  >
                    {loading ? '🔄 Refreshing...' : '🔄 Refresh'}
                  </button>
                </div>
                
                {fetchError && (
                  <div className="alert alert-warning">
                    <strong>⚠️ Error:</strong> {fetchError}
                    <button 
                      className="btn btn-sm btn-link"
                      onClick={handleRefreshOrders}
                    >
                      Try Again
                    </button>
                  </div>
                )}
                
                {loading ? (
                  <div className="loading">
                    <div className="spinner-border text-primary"></div>
                    <p>Loading orders...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📦</div>
                    <h3>No orders yet</h3>
                    <p>You haven't placed any orders. Start exploring restaurants!</p>
                    <button 
                      className="btn-primary mt-3"
                      onClick={() => navigate('/')}
                    >
                      Browse Restaurants
                    </button>
                  </div>
                ) : (
                  <div className="orders-list">
                    <p className="text-muted mb-3">
                      Found {orders.length} order{orders.length !== 1 ? 's' : ''}
                    </p>
                    {orders.map((order) => (
                      <div key={order._id} className="order-card">
                        <div className="order-header">
                          <div>
                            <div className="order-id">Order #{order.orderId}</div>
                            <div className="order-date">{formatDate(order.createdAt)}</div>
                          </div>
                          {getStatusBadge(order.orderStatus)}
                        </div>

                        <div className="order-details">
                          <div className="order-items">
                            {order.items.slice(0, 2).map((item, idx) => (
                              <div key={item._id || idx}>
                                {item.menuItem.name} × {item.quantity}
                              </div>
                            ))}
                            {order.items.length > 2 && (
                              <div>+{order.items.length - 2} more items</div>
                            )}
                          </div>
                          
                          <div className="order-amount">
                            ₹{order.totalAmount}
                          </div>
                          
                          <div className="order-restaurant">
                            {order.items[0]?.restaurant?.name || 'Restaurant'}
                          </div>
                        </div>

                        <div className="order-actions">
                          <button 
                            className="btn-outline"
                            onClick={() => handleViewOrder(order._id)}
                          >
                            View Details
                          </button>
                          {order.orderStatus === 'delivered' && (
                            <button 
                              className="btn-outline"
                              onClick={() => handleReorder(order)}
                            >
                              Reorder
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>              
            )}
            
            <div className="mt-3 text-center">
              <Link to="/" className="text-muted small">
                ← Back to Home
              </Link>
            </div>  
            
            {/* Saved Addresses Section */}
            {activeSection === 'addresses' && (
              <div className="profile-section">
                <h2>Saved Addresses</h2>
                
                <div className="empty-state">
                  <div className="empty-state-icon">📍</div>
                  <h3>No saved addresses</h3>
                  <p>Save your frequently used addresses for faster checkout</p>
                  <button 
                    className="btn-primary mt-3"
                    onClick={() => setActiveSection('personal-info')}
                  >
                    Add Address
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;