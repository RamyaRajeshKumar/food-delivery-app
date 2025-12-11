import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import './OrderSuccess.css';

function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const { orderId, amount, paymentMethod } = location.state || {};

  // ==========================================
  // REDIRECT IF NO ORDER DATA
  // ==========================================
  if (!orderId) {
    navigate('/');
    return null;
  }

  return (
    <>
      <Header />
      
      <div className="order-success-page">
        <div className="container my-5">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="success-card text-center">
                {/* Success Icon */}
                <div className="success-icon">
                  <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                    <circle cx="40" cy="40" r="38" stroke="#48c479" strokeWidth="4"/>
                    <path d="M25 40L35 50L55 30" stroke="#48c479" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                <h1 className="success-title">Order Placed Successfully!</h1>
                <p className="success-message">
                  Thank you for your order. Your food will be delivered soon.
                </p>

                {/* Order Details */}
                <div className="order-details">
                  <div className="detail-row">
                    <span className="detail-label">Order ID:</span>
                    <span className="detail-value">#{orderId}</span>
                  </div>
                  
                  {amount && (
                    <div className="detail-row">
                      <span className="detail-label">Total Amount:</span>
                      <span className="detail-value">₹{amount}</span>
                    </div>
                  )}

                  {paymentMethod && (
                    <div className="detail-row">
                      <span className="detail-label">Payment Method:</span>
                      <span className="detail-value">
                        {paymentMethod === 'cod' 
                          ? 'Cash on Delivery' 
                          : paymentMethod === 'upi'
                          ? 'UPI Payment'
                          : 'Card Payment'}
                      </span>
                    </div>
                  )}

                  {paymentMethod === 'cod' && (
                    <div className="alert alert-info mt-3">
                      <small>
                        💵 Please keep exact change ready for cash on delivery
                      </small>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="success-actions">
                  <button 
                    className="btn btn-primary btn-lg mb-2"
                    onClick={() => navigate('/profile', { 
                      state: { activeSection: 'order-history' } 
                    })}
                  >
                    View My Orders
                  </button>
                  
                  <button 
                    className="btn btn-outline-primary btn-lg"
                    onClick={() => navigate('/')}
                  >
                    Continue Shopping
                  </button>
                </div>

                {/* Delivery Timeline */}
                <div className="delivery-info mt-4">
                  <h5>What's Next?</h5>
                  <ul className="timeline">
                    <li className="completed">✅ Order confirmed</li>
                    <li className="active">👨‍🍳 Restaurant is preparing your food</li>
                    <li>🚚 Delivery partner will pick up soon</li>
                    <li>🏠 Enjoy your meal!</li>
                  </ul>
                </div>

                {/* Estimated Delivery Time */}
                <div className="alert alert-success mt-4">
                  <strong>⏱️ Estimated Delivery Time:</strong> 30-45 minutes
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default OrderSuccess;