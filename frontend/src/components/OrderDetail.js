import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from './Header';
import api from '../api';
import './OrderDetail.css';

function OrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    fetchOrderDetail();
  }, [orderId]);

  const fetchOrderDetail = async () => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      setOrder(response.data.order);
    } catch (err) {
      console.error("Error fetching order details:", err);
      alert('Error loading order details');
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = async () => {
    if (!window.confirm('Add all items from this order to cart?')) return;
    
    setReordering(true);
    try {
      for (const item of order.items) {
        await api.post('/cart/add', {
          menuItemId: item.menuItem._id,
          restaurantId: item.restaurant._id,
          quantity: item.quantity
        });
      }
      navigate('/cart');
    } catch (err) {
      console.error("Error reordering:", err);
      alert('Error adding items to cart. Please try again.');
    } finally {
      setReordering(false);
    }
  };

  const getTimelineSteps = (status) => {
    const steps = [
      { key: 'confirmed', label: 'Order Confirmed', icon: '✅' },
      { key: 'preparing', label: 'Preparing Food', icon: '👨‍🍳' },
      { key: 'out-for-delivery', label: 'Out for Delivery', icon: '🚚' },
      { key: 'delivered', label: 'Delivered', icon: '🏠' }
    ];

    const statusIndex = {
      'pending': 0,
      'confirmed': 0,
      'preparing': 1,
      'out-for-delivery': 2,
      'delivered': 3,
      'cancelled': -1
    };

    const currentIndex = statusIndex[status] || 0;

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex
    }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="order-detail-page">
        <Header />
        <div className="container">
          <div className="loading">Loading order details...</div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-detail-page">
        <Header />
        <div className="container text-center my-5">
          <h3>Order not found</h3>
          <button className="btn btn-primary mt-3" onClick={() => navigate('/profile')}>
            Back to Profile
          </button>
        </div>
      </div>
    );
  }

  const timelineSteps = getTimelineSteps(order.status);

  return (
    <div className="order-detail-page">
      <Header />
      
      <div className="order-detail-container">
        {/* Order Header */}
        <div className="order-header">
          <div>
            <h1 className="order-title">Order #{order.orderId}</h1>
            <p className="order-subtitle">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          <div className="order-actions">
            <button 
              className="btn-outline"
              onClick={() => navigate('/profile')}
            >
              ← Back to Orders
            </button>
            {order.status === 'delivered' && (
              <button 
                className="btn-primary"
                onClick={handleReorder}
                disabled={reordering}
              >
                {reordering ? 'Adding...' : 'Reorder'}
              </button>
            )}
          </div>
        </div>

        {/* Order Timeline */}
        {order.status !== 'cancelled' && (
          <div className="order-timeline">
            <h3>Order Status: <span style={{ color: '#48c479' }}>{order.status}</span></h3>
            <div className="timeline-steps">
              {timelineSteps.map((step, index) => (
                <div key={step.key} className="timeline-step">
                  <div className={`step-icon ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}`}>
                    {step.icon}
                  </div>
                  <div className={`step-label ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}`}>
                    {step.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Restaurant Info */}
        {order.items[0]?.restaurant && (
          <div className="restaurant-info">
            <div className="restaurant-avatar">
              {order.items[0].restaurant.name.charAt(0)}
            </div>
            <div className="restaurant-details">
              <h3>{order.items[0].restaurant.name}</h3>
              <p>{order.items[0].restaurant.address}</p>
            </div>
          </div>
        )}

        <div className="order-content">
          {/* Left Column - Order Items */}
          <div className="order-left">
            <div className="order-items-section">
              <h3>Order Items</h3>
              {order.items.map((item) => (
                <div key={item._id} className="order-item">
                  <div className="item-info">
                    <div className="item-name">{item.menuItem.name}</div>
                    <div className="item-description">{item.menuItem.description}</div>
                    <div className="item-price">₹{item.menuItem.price}</div>
                    <div className="item-quantity">Quantity: {item.quantity}</div>
                  </div>
                  <div className="item-total">
                    ₹{item.menuItem.price * item.quantity}
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery Information */}
            <div className="delivery-info-section">
              <h3>Delivery Information</h3>
              <div className="info-group">
                <div className="info-label">Delivery Address</div>
                <div className="info-value">
                  {order.deliveryInfo?.address}<br />
                  {order.deliveryInfo?.city} - {order.deliveryInfo?.pincode}
                </div>
              </div>
              
              <div className="info-group">
                <div className="info-label">Contact Person</div>
                <div className="info-value">
                  {order.deliveryInfo?.name}<br />
                  {order.deliveryInfo?.phone}
                </div>
              </div>

              {order.deliveryInfo?.instructions && (
                <div className="info-group">
                  <div className="info-label">Delivery Instructions</div>
                  <div className="info-value">{order.deliveryInfo.instructions}</div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="order-right">
            <div className="order-summary-section">
              <h3>Order Summary</h3>
              
              <div className="summary-row">
                <span>Items Total</span>
                <span>₹{order.totalAmount - 40 - (order.totalAmount * 0.05)}</span>
              </div>
              
              <div className="summary-row">
                <span>Delivery Fee</span>
                <span>₹40</span>
              </div>
              
              <div className="summary-row">
                <span>GST (5%)</span>
                <span>₹{Math.round(order.totalAmount * 0.05)}</span>
              </div>
              
              <div className="summary-row total">
                <span>Total Amount</span>
                <span>₹{order.totalAmount}</span>
              </div>

              <div className="info-group mt-4">
                <div className="info-label">Payment Method</div>
                <div className="info-value">
                  {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 
                   order.paymentMethod === 'upi' ? 'UPI' : 'Credit/Debit Card'}
                </div>
              </div>

              <div className="info-group">
                <div className="info-label">Payment Status</div>
                <div className="info-value" style={{ 
                  color: order.paymentStatus === 'paid' ? '#48c479' : '#f57c00' 
                }}>
                  {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                </div>
              </div>
            </div>

            {/* Help Section */}
            <div className="help-section">
              <h3>Need Help?</h3>
              <p>If you have any questions about your order, contact our support team.</p>
              <button className="btn-outline mt-2">
                📞 Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;