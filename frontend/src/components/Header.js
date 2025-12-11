import React, { useState, useEffect } from 'react';
import './Header.css';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { getCartItemCount } from '../utils/cartHelper';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadCartCount();
    // Refresh cart count every 3 seconds
    const interval = setInterval(loadCartCount, 3000);
    return () => clearInterval(interval);
  }, [user]); 

  const loadCartCount = async () => {
    try {
      const count = await getCartItemCount();
      setCartCount(count);
    } catch (error) {
      console.error("Error loading cart count:", error);
    }
  };

  // Updated Logout Function
  const handleLogout = () => {
    logout(); 
    // Use replace: true to overwrite the history entry so "Back" button works correctly
    navigate('/', { replace: true });
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light header-navbar">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">FoodDelivery</Link>

        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarSupportedContent"
          aria-controls="navbarSupportedContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarSupportedContent">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center">
            <li className="nav-item me-3">
              <Link className="nav-link" to="/search">Browse Restaurants</Link>
            </li>
            
            {user ? (
              <li className="nav-item dropdown me-2">
                <button 
                  className="nav-link dropdown-toggle bg-transparent border-0" 
                  id="navbarDropdown" 
                  data-bs-toggle="dropdown" 
                  aria-expanded="false"
                  type="button"
                >
                  Hi, {user.name}
                </button>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                  <li>
                    <Link className="dropdown-item" to="/profile">My Profile</Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/profile">My Orders</Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      Logout
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">Login</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/signup">Create Account</Link>
                </li>
              </>
            )}

            <li className="nav-item ms-3">
              <Link className="nav-link cart-link position-relative" to="/cart">
                🛒 Cart 
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {cartCount}
                    <span className="visually-hidden">items in cart</span>
                  </span>
                )}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Header;