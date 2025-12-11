// utils/cartHelper.js
import api from '../api';

/**
 * Get authenticated user ID - NO GUEST FALLBACK
 * Returns null if user is not authenticated
 */
export const getUserId = () => {
  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user && user._id) {
        console.log("Using authenticated user ID:", user._id);
        return user._id;
      }
      if (user && user.id) {
        console.log("Using authenticated user ID:", user.id);
        return user.id;
      }
    }
  } catch (error) {
    console.error("Error parsing user from localStorage:", error);
  }

  // NO GUEST FALLBACK - return null if not authenticated
  console.log("No authenticated user found");
  return null;
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return getUserId() !== null;
};

/**
 * Add item to cart - REQUIRES AUTHENTICATION
 */
export const addToCart = async (menuItem, restaurant, quantity = 1) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Authentication required. Please login to add items to cart.');
    }
    
    console.log("Adding to cart for authenticated user:", userId);
    
    const response = await api.post(`/cart/${userId}/items`, {
      menuItem: {
        name: menuItem.name,
        price: menuItem.price,
        description: menuItem.description
      },
      quantity,
      restaurant: {
        id: restaurant._id,
        name: restaurant.name,
        address: restaurant.address
      }
    });

    console.log("Item added successfully");
    return response.data;
  } catch (error) {
    console.error("Error adding to cart:", error);
    throw error;
  }
};

/**
 * Get total number of items in cart - REQUIRES AUTHENTICATION
 */
export const getCartItemCount = async () => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      console.log("No authenticated user - cart count is 0");
      return 0;
    }
    
    const response = await api.get(`/cart/${userId}`);
    const count = response.data.items.reduce((total, item) => total + item.quantity, 0);
    console.log("Cart item count:", count);
    return count;
  } catch (error) {
    console.error("Error getting cart count:", error);
    return 0;
  }
};

/**
 * Get full cart - REQUIRES AUTHENTICATION
 */
export const getCart = async () => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Authentication required. Please login to view cart.');
    }
    
    const response = await api.get(`/cart/${userId}`);
    return response.data;
  } catch (error) {
    console.error("Error getting cart:", error);
    throw error;
  }
};

/**
 * Update cart item quantity - REQUIRES AUTHENTICATION
 */
export const updateCartItem = async (itemId, quantity) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Authentication required');
    }
    
    const response = await api.put(`/cart/${userId}/items/${itemId}`, { quantity });
    return response.data;
  } catch (error) {
    console.error("Error updating cart item:", error);
    throw error;
  }
};

/**
 * Remove item from cart - REQUIRES AUTHENTICATION
 */
export const removeCartItem = async (itemId) => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Authentication required');
    }
    
    const response = await api.delete(`/cart/${userId}/items/${itemId}`);
    return response.data;
  } catch (error) {
    console.error("Error removing cart item:", error);
    throw error;
  }
};

/**
 * Clear entire cart - REQUIRES AUTHENTICATION
 */
export const clearCart = async () => {
  try {
    const userId = getUserId();
    
    if (!userId) {
      throw new Error('Authentication required');
    }
    
    const response = await api.delete(`/cart/${userId}`);
    return response.data;
  } catch (error) {
    console.error("Error clearing cart:", error);
    throw error;
  }
};