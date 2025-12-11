import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import api from '../api';
import { useAuth } from '../AuthContext';
import './OrderDetails.css';

function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ==========================================
  // AUTHENTICATION CHECK
  // ==========================================
  useEffect(() => {
    if (!user) {
      navigate('/login', {
        state: {
          from: `/order-details/${orderId}`,
          message: 'Please login to view order details'
        }
      });
      return;
    }
    fetchOrderDetails();
  }, [user, orderId, navigate]);

  // ==========================================
  // FETCH ORDER DETAILS
  // ==========================================
  const fetchOrderDetails = async () => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      
      // Verify this order belongs to the logged-in user
      if (response.data.order.deliveryInfo.userId !== user._id) {
        setError('You do not have permission to view this order.');
        setLoading(false);
        return;
      }
      
      setOrder(response.data.order);
      setError('');
    } catch (err) {
      console.error('Error fetching order details:', err);
      if (err.response?.status === 404) {
        setError('Order not found.');
      } else if (err.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load order details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // CANCEL ORDER
  // ==========================================
  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      const response = await api.patch(`/orders/${orderId}/cancel`);
      if (response.data.success) {
        setOrder(response.data.order);
        alert('Order cancelled successfully');
      }
    } catch (err) {
      console.error('Error cancelling order:', err);
      alert(err.response?.data?.message || 'Failed to cancel order');
    }
  };

  // ==========================================
  // REORDER
  // ==========================================
  const handleReorder = async () => {
    if (!window.confirm('Add all items from this order to cart?')) return;
    
    try {
      // Clear existing cart
      await api.delete(`/cart/${user._id}`);
      
      // Add each item to cart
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
      console.error('Error reordering:', err);
      alert('Failed to add items to cart. Please try again.');
    }
  };

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      'confirmed': { 
        class: 'status-confirmed', 
        icon: '✓', 
        text: 'Order Confirmed',
        description: 'Your order has been confirmed'
      },
      'preparing': { 
        class: 'status-preparing', 
        icon: '👨‍🍳', 
        text: 'Preparing',
        description: 'Restaurant is preparing your food'
      },
      'out_for_delivery': { 
        class: 'status-delivery', 
        icon: '🚚', 
        text: 'Out for Delivery',
        description: 'Your order is on the way'
      },
      'delivered': { 
        class: 'status-delivered', 
        icon: '✅', 
        text: 'Delivered',
        description: 'Order has been delivered'
      },
      'cancelled': { 
        class: 'status-cancelled', 
        icon: '❌', 
        text: 'Cancelled',
        description: 'Order has been cancelled'
      }
    };
    return statusMap[status] || statusMap['confirmed'];
  };

  const getPaymentMethodText = (method) => {
    const methods = {
      'card': 'Credit/Debit Card',
      'upi': 'UPI Payment',
      'cod': 'Cash on Delivery'
    };
    return methods[method] || method;
  };

  const getPaymentStatusBadge = (status) => {
    const badges = {
      'paid': <span className="badge bg-success">Paid</span>,
      'pending': <span className="badge bg-warning">Pending</span>,
      'failed': <span className="badge bg-danger">Failed</span>
    };
    return badges[status] || badges['pending'];
  };

  // ==========================================
  // LOADING STATE
  // ==========================================
  if (loading) {
    return (
      <>
        <Header />
        <div className="container my-5 text-center">
          <div className="spinner-border text-primary"></div>
          <p className="mt-3">Loading order details...</p>
        </div>
      </>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================
  if (error) {
    return (
      <>
        <Header />
        <div className="container my-5">
          <div className="alert alert-danger">{error}</div>
          <button className="btn btn-primary" onClick={() => navigate('/profile')}>
            Back to Profile
          </button>
        </div>
      </>
    );
  }

  // ==========================================
  // NO ORDER STATE
  // ==========================================
  if (!order) {
    return (
      <>
        <Header />
        <div className="container my-5 text-center">
          <h3>Order not found</h3>
          <button className="btn btn-primary mt-3" onClick={() => navigate('/profile')}>
            Back to Profile
          </button>
        </div>
      </>
    );
  }

  const statusInfo = getStatusInfo(order.orderStatus);
  const canCancel = ['confirmed', 'preparing'].includes(order.orderStatus);
  const canReorder = order.orderStatus === 'delivered';

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <>
      <Header />
      
      <div className="order-details-page">
        <div className="container my-5">
          {/* Back Button */}
          <button 
            className="btn btn-outline-secondary mb-4"
            onClick={() => navigate('/profile', { state: { activeSection: 'order-history' } })}
          >
            ← Back to Orders
          </button>

          <div className="row">
            {/* Left Column - Order Details */}
            <div className="col-lg-8">
              {/* Order Status Card */}
              <div className={`card mb-4 order-status-card ${statusInfo.class}`}>
                <div className="card-body">
                  <div className="status-header">
                    <div className="status-icon">{statusInfo.icon}</div>
                    <div>
                      <h3 className="mb-1">{statusInfo.text}</h3>
                      <p className="mb-0">{statusInfo.description}</p>
                    </div>
                  </div>
                  <div className="order-id-section mt-3">
                    <strong>Order ID:</strong> #{order.orderId}
                  </div>
                  <div className="order-date">
                    <strong>Placed on:</strong> {formatDate(order.createdAt)}
                  </div>
                  {order.deliveredAt && (
                    <div className="order-date">
                      <strong>Delivered on:</strong> {formatDate(order.deliveredAt)}
                    </div>
                  )}
                  {order.cancelledAt && (
                    <div className="order-date">
                      <strong>Cancelled on:</strong> {formatDate(order.cancelledAt)}
                    </div>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="card mb-4">
                <div className="card-header">
                  <h4 className="mb-0">Order Items</h4>
                </div>
                <div className="card-body">
                  {order.items.map((item, index) => (
                    <div key={index} className="order-item">
                      <div className="item-info">
                        <h5>{item.menuItem.name}</h5>
                        <p className="text-muted mb-1">{item.menuItem.description}</p>
                        <p className="text-muted mb-0">
                          <small>📍 {item.restaurant.name}</small>
                        </p>
                      </div>
                      <div className="item-pricing">
                        <div className="quantity">Qty: {item.quantity}</div>
                        <div className="price">₹{item.menuItem.price}</div>
                        <div className="total">₹{item.menuItem.price * item.quantity}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h4 className="mb-0">Delivery Information</h4>
                </div>
                <div className="card-body">
                  <div className="delivery-info">
                    <div className="info-row">
                      <strong>Name:</strong>
                      <span>{order.deliveryInfo.name}</span>
                    </div>
                    <div className="info-row">
                      <strong>Phone:</strong>
                      <span>{order.deliveryInfo.phone}</span>
                    </div>
                    {order.deliveryInfo.email && (
                      <div className="info-row">
                        <strong>Email:</strong>
                        <span>{order.deliveryInfo.email}</span>
                      </div>
                    )}
                    <div className="info-row">
                      <strong>Address:</strong>
                      <span>
                        {order.deliveryInfo.address}, {order.deliveryInfo.city} - {order.deliveryInfo.pincode}
                      </span>
                    </div>
                    {order.deliveryInfo.instructions && (
                      <div className="info-row">
                        <strong>Instructions:</strong>
                        <span>{order.deliveryInfo.instructions}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Summary */}
            <div className="col-lg-4">
              {/* Payment Summary */}
              <div className="card mb-4">
                <div className="card-header">
                  <h4 className="mb-0">Payment Summary</h4>
                </div>
                <div className="card-body">
                  <div className="summary-row">
                    <span>Total Amount</span>
                    <strong>₹{order.totalAmount}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Payment Method</span>
                    <span>{getPaymentMethodText(order.paymentMethod)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Payment Status</span>
                    <span>{getPaymentStatusBadge(order.paymentStatus)}</span>
                  </div>
                  {order.paymentDetails?.last4 && (
                    <div className="summary-row">
                      <span>Card</span>
                      <span>**** {order.paymentDetails.last4}</span>
                    </div>
                  )}
                  {order.paymentDetails?.upiId && (
                    <div className="summary-row">
                      <span>UPI ID</span>
                      <span>{order.paymentDetails.upiId}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="card">
                <div className="card-body">
                  <h5 className="mb-3">Actions</h5>
                  
                  {canReorder && (
                    <button 
                      className="btn btn-primary w-100 mb-2"
                      onClick={handleReorder}
                    >
                      🔄 Reorder
                    </button>
                  )}
                  
                  {canCancel && (
                    <button 
                      className="btn btn-danger w-100 mb-2"
                      onClick={handleCancelOrder}
                    >
                      ❌ Cancel Order
                    </button>
                  )}
                  
                  <button 
                    className="btn btn-outline-secondary w-100"
                    onClick={() => navigate('/')}
                  >
                    🏠 Back to Home
                  </button>
                </div>
              </div>

              {/* Help Section */}
              <div className="card mt-4">
                <div className="card-body">
                  <h5 className="mb-3">Need Help?</h5>
                  <p className="text-muted small mb-2">
                    Contact customer support for any issues with your order.
                  </p>
                  <button className="btn btn-outline-primary w-100">
                    📞 Contact Support
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default OrderDetails;