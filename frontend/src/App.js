import React from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Cart from './pages/Cart.js';
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/forgotPassword.jsx";
import SearchPage from "./pages/SearchPage";
import RestaurantDetails from './pages/RestaurantDetails'; // Import the new page
import Checkout from './pages/Checkout'; 
import OrderSuccess from './pages/OrderSuccess';
import OrderDetails from './pages/OrderDetails';
import Profile from './components/Profile';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/restaurants/:id" element={<RestaurantDetails />} /> {/* Add the new route */}
        <Route path="/checkout" element={<Checkout />} />        
        <Route path="/cart" element={<Cart />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/order-details/:orderId" element={<OrderDetails />} /> 
        <Route path="/profile" element={<Profile />} />        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
