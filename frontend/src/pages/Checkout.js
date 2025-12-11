import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import api from '../api';
import { useAuth } from '../AuthContext';
import './Checkout.css';

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [cart, setCart] = useState(location.state?.cart || null);
  const [loading, setLoading] = useState(!cart);
  const [processingPayment, setProcessingPayment] = useState(false);
  
  const [deliveryInfo, setDeliveryInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
    instructions: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('card'); // card, upi, cod

  // Card details state
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  });

  // UPI state
  const [upiId, setUpiId] = useState('');

  // ==========================================
  // AUTHENTICATION CHECK - Redirect if not logged in
  // ==========================================
  useEffect(() => {
    if (!user) {
      navigate('/login', { 
        state: { 
          from: '/checkout',
          message: 'Please login to complete your order' 
        } 
      });
    }
  }, [user, navigate]);

  // ==========================================
  // PRE-FILL USER DATA
  // ==========================================
  useEffect(() => {
    if (user) {
      setDeliveryInfo(prev => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.phone || prev.phone,
        address: user.address || prev.address,
        city: user.city || prev.city,
        pincode: user.pincode || prev.pincode
      }));
    }
  }, [user]);

  // ==========================================
  // FETCH CART IF NOT PROVIDED
  // ==========================================
  useEffect(() => {
    if (!cart) {
      fetchCart();
    }
  }, [cart]);

  const fetchCart = async () => {
    try {
      if (!user?._id) {
        navigate('/login');
        return;
      }
      
      const response = await api.get(`/cart/${user._id}`);
      if (response.data.items.length === 0) {
        alert('Your cart is empty');
        navigate('/cart');
        return;
      }
      setCart(response.data);
    } catch (err) {
      console.error("Error fetching cart:", err);
      alert('Failed to load cart data');
      navigate('/cart');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // FORM HANDLERS
  // ==========================================
  const handleInputChange = (e) => {
    setDeliveryInfo({
      ...deliveryInfo,
      [e.target.name]: e.target.value
    });
  };

  const handleCardInputChange = (e) => {
    let value = e.target.value;
    const name = e.target.name;

    // Format card number with spaces
    if (name === 'cardNumber') {
      value = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      if (value.length > 19) return;
    }

    // Limit CVV to 3 digits
    if (name === 'cvv' && value.length > 3) return;

    setCardDetails({
      ...cardDetails,
      [name]: value
    });
  };

  // ==========================================
  // FORM VALIDATION
  // ==========================================
  const validateForm = () => {
    const { name, phone, address, city, pincode } = deliveryInfo;
    
    if (!name || !phone || !address || !city || !pincode) {
      alert('Please fill in all required delivery details');
      return false;
    }
    
    if (phone.length < 10) {
      alert('Please enter a valid 10-digit phone number');
      return false;
    }
    
    if (pincode.length !== 6) {
      alert('Please enter a valid 6-digit pincode');
      return false;
    }

    // Validate payment method
    if (paymentMethod === 'card') {
      const { cardNumber, cardName, expiryMonth, expiryYear, cvv } = cardDetails;
      
      if (!cardNumber || !cardName || !expiryMonth || !expiryYear || !cvv) {
        alert('Please fill in all card details');
        return false;
      }
      
      if (cardNumber.replace(/\s/g, '').length !== 16) {
        alert('Card number must be 16 digits');
        return false;
      }
      
      if (cvv.length !== 3) {
        alert('CVV must be 3 digits');
        return false;
      }
    }

    if (paymentMethod === 'upi') {
      if (!upiId || !upiId.includes('@')) {
        alert('Please enter a valid UPI ID (e.g., yourname@bankname)');
        return false;
      }
    }

    return true;
  };

  // ==========================================
  // CALCULATIONS
  // ==========================================
  const deliveryFee = 40;
  const gstRate = 0.05;
  const gstAmount = Math.round((cart?.totalAmount || 0) * gstRate);
  const grandTotal = Math.round((cart?.totalAmount || 0) + deliveryFee + gstAmount);

  // ==========================================
  // PAYMENT SIMULATION
  // ==========================================
  const simulatePaymentProcessing = () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 2500);
    });
  };

  // ==========================================
  // PLACE ORDER
  // ==========================================
  const handlePlaceOrder = async () => {
    // Validate user is still logged in
    if (!user?._id) {
      alert('Session expired. Please login again.');
      navigate('/login');
      return;
    }

    if (!validateForm()) return;

    setProcessingPayment(true);

    try {
      // Simulate payment processing
      await simulatePaymentProcessing();

      // Double-check authentication before order creation
      if (!user._id) {
        throw new Error('Authentication required');
      }

      // Prepare order data with authenticated user ID
      const orderDeliveryInfo = {
        ...deliveryInfo,
        userId: user._id // Always use authenticated user ID
      };

      const orderData = {
        deliveryInfo: orderDeliveryInfo,
        cartItems: cart.items,
        totalAmount: grandTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
        paymentDetails: paymentMethod === 'card' 
          ? { last4: cardDetails.cardNumber.replace(/\s/g, '').slice(-4) }
          : paymentMethod === 'upi'
          ? { upiId }
          : null
      };

      console.log("Creating order with user ID:", user._id);

      const { data } = await api.post('/orders/create-order', orderData);

      if (data.success) {
        // Clear cart using authenticated user ID
        await api.delete(`/cart/${user._id}`);
        
        // Navigate to success page (replace prevents back button to checkout)
        navigate('/order-success', { 
          state: { 
            orderId: data.orderNumber,
            amount: grandTotal,
            paymentMethod
          },
          replace: true
        });
      } else {
        throw new Error('Order creation failed');
      }
    } catch (error) {
      console.error('Error creating order:', error);
      
      // Specific error messages based on error type
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        navigate('/login');
      } else if (error.response?.status === 400) {
        alert('Invalid order data. Please check your information and try again.');
      } else if (error.message === 'Authentication required') {
        alert('Please login to continue.');
        navigate('/login');
      } else {
        alert('Failed to create order. Please try again or contact support.');
      }
    } finally {
      setProcessingPayment(false);
    }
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
          <p className="mt-3">Loading checkout...</p>
        </div>
      </>
    );
  }

  // ==========================================
  // PREVENT RENDERING IF NO USER
  // ==========================================
  if (!user) {
    return null;
  }

  // ==========================================
  // EMPTY CART CHECK
  // ==========================================
  if (!cart || cart.items.length === 0) {
    return (
      <>
        <Header />
        <div className="container my-5 text-center">
          <h3>Your cart is empty</h3>
          <button className="btn btn-primary mt-3" onClick={() => navigate('/')}>
            Browse Restaurants
          </button>
        </div>
      </>
    );
  }

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <>
      <Header />
      
      <div className="checkout-page">
        <div className="container my-5">
          <h1 className="mb-4">Checkout</h1>

          <div className="row">
            {/* Left Column - Delivery & Payment Info */}
            <div className="col-lg-7">
              {/* Delivery Information */}
              <div className="card mb-4">
                <div className="card-body">
                  <h4 className="card-title mb-3">📍 Delivery Information</h4>
                  
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="name"
                        value={deliveryInfo.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label">Phone Number *</label>
                      <input
                        type="tel"
                        className="form-control"
                        name="phone"
                        value={deliveryInfo.phone}
                        onChange={handleInputChange}
                        placeholder="10 digit mobile number"
                        maxLength="10"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={deliveryInfo.email}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Delivery Address *</label>
                    <textarea
                      className="form-control"
                      name="address"
                      value={deliveryInfo.address}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="House No., Building Name, Street"
                      required
                    ></textarea>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">City *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="city"
                        value={deliveryInfo.city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label">Pincode *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="pincode"
                        value={deliveryInfo.pincode}
                        onChange={handleInputChange}
                        placeholder="6 digit pincode"
                        maxLength="6"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Delivery Instructions (Optional)</label>
                    <textarea
                      className="form-control"
                      name="instructions"
                      value={deliveryInfo.instructions}
                      onChange={handleInputChange}
                      rows="2"
                      placeholder="E.g., Ring the doorbell, Leave at door"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="card">
                <div className="card-body">
                  <h4 className="card-title mb-3">💳 Payment Method</h4>
                  
                  {/* Payment Method Selection */}
                  <div className="payment-methods mb-4">
                    <div 
                      className={`payment-option ${paymentMethod === 'card' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('card')}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'card'}
                        readOnly
                      />
                      <div>
                        <strong>💳 Credit/Debit Card</strong>
                        <br />
                        <small className="text-muted">Visa, Mastercard, Rupay</small>
                      </div>
                    </div>

                    <div 
                      className={`payment-option ${paymentMethod === 'upi' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('upi')}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'upi'}
                        readOnly
                      />
                      <div>
                        <strong>📱 UPI</strong>
                        <br />
                        <small className="text-muted">Google Pay, PhonePe, Paytm</small>
                      </div>
                    </div>

                    <div 
                      className={`payment-option ${paymentMethod === 'cod' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('cod')}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'cod'}
                        readOnly
                      />
                      <div>
                        <strong>💵 Cash on Delivery</strong>
                        <br />
                        <small className="text-muted">Pay when you receive</small>
                      </div>
                    </div>
                  </div>

                  {/* Card Details Form */}
                  {paymentMethod === 'card' && (
                    <div className="payment-details">
                      <div className="mb-3">
                        <label className="form-label">Card Number</label>
                        <input
                          type="text"
                          className="form-control"
                          name="cardNumber"
                          value={cardDetails.cardNumber}
                          onChange={handleCardInputChange}
                          placeholder="1234 5678 9012 3456"
                        />
                        <small className="text-muted">Demo: Use any 16 digits</small>
                      </div>

                      <div className="mb-3">
                        <label className="form-label">Cardholder Name</label>
                        <input
                          type="text"
                          className="form-control"
                          name="cardName"
                          value={cardDetails.cardName}
                          onChange={handleCardInputChange}
                          placeholder="Name on card"
                        />
                      </div>

                      <div className="row">
                        <div className="col-md-8 mb-3">
                          <label className="form-label">Expiry Date</label>
                          <div className="row">
                            <div className="col-6">
                              <select
                                className="form-select"
                                name="expiryMonth"
                                value={cardDetails.expiryMonth}
                                onChange={handleCardInputChange}
                              >
                                <option value="">MM</option>
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                  <option key={m} value={m.toString().padStart(2, '0')}>
                                    {m.toString().padStart(2, '0')}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="col-6">
                              <select
                                className="form-select"
                                name="expiryYear"
                                value={cardDetails.expiryYear}
                                onChange={handleCardInputChange}
                              >
                                <option value="">YYYY</option>
                                {Array.from({ length: 10 }, (_, i) => 2024 + i).map(y => (
                                  <option key={y} value={y}>{y}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="col-md-4 mb-3">
                          <label className="form-label">CVV</label>
                          <input
                            type="password"
                            className="form-control"
                            name="cvv"
                            value={cardDetails.cvv}
                            onChange={handleCardInputChange}
                            placeholder="123"
                            maxLength="3"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* UPI Details Form */}
                  {paymentMethod === 'upi' && (
                    <div className="payment-details">
                      <div className="mb-3">
                        <label className="form-label">UPI ID</label>
                        <input
                          type="text"
                          className="form-control"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@upi"
                        />
                        <small className="text-muted">Demo: Use any valid format (name@bankname)</small>
                      </div>
                    </div>
                  )}

                  {/* COD Note */}
                  {paymentMethod === 'cod' && (
                    <div className="alert alert-info">
                      <strong>ℹ️ Cash on Delivery</strong>
                      <p className="mb-0 mt-2">Please keep exact change ready. Our delivery partner will collect ₹{grandTotal} at the time of delivery.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="col-lg-5">
              <div className="card sticky-top" style={{ top: '20px' }}>
                <div className="card-body">
                  <h4 className="card-title mb-3">📦 Order Summary</h4>

                  {/* Cart Items */}
                  <div className="order-items mb-3">
                    {cart.items.map((item) => (
                      <div key={item._id} className="d-flex justify-content-between mb-2">
                        <div>
                          <strong>{item.menuItem.name}</strong>
                          <br />
                          <small className="text-muted">
                            {item.restaurant.name} × {item.quantity}
                          </small>
                        </div>
                        <div>₹{item.menuItem.price * item.quantity}</div>
                      </div>
                    ))}
                  </div>

                  <hr />

                  {/* Price Breakdown */}
                  <div className="d-flex justify-content-between mb-2">
                    <span>Subtotal</span>
                    <span>₹{cart.totalAmount}</span>
                  </div>

                  <div className="d-flex justify-content-between mb-2">
                    <span>Delivery Fee</span>
                    <span>₹{deliveryFee}</span>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span>GST (5%)</span>
                    <span>₹{gstAmount}</span>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between mb-4">
                    <strong>Total Amount</strong>
                    <strong className="text-primary fs-4">₹{grandTotal}</strong>
                  </div>

                  <button
                    className="btn btn-success w-100 btn-lg"
                    onClick={handlePlaceOrder}
                    disabled={processingPayment}
                  >
                    {processingPayment ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Processing Payment...
                      </>
                    ) : (
                      <>
                        {paymentMethod === 'cod' ? 'Place Order' : 'Pay Now'} - ₹{grandTotal}
                      </>
                    )}
                  </button>

                  <button
                    className="btn btn-outline-secondary w-100 mt-2"
                    onClick={() => navigate('/cart')}
                    disabled={processingPayment}
                  >
                    ← Back to Cart
                  </button>

                  <div className="text-center mt-3">
                    <small className="text-muted">
                      🔒 This is a demo payment system. No real money will be charged.
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Checkout;