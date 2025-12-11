import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./SearchPage.css";
import api from "../api";
import Header from "../components/Header";

function SearchPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Parse URL parameters
  const searchParams = new URLSearchParams(location.search);
  
  const [filters, setFilters] = useState({
    location: searchParams.get("location") || "",
    searchQuery: searchParams.get("query") || "",
    cuisine: searchParams.get("cuisine") || "",
    minRating: searchParams.get("rating") || ""
  });
  
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState("relevance");
  const [viewMode, setViewMode] = useState("grid"); // grid or list

  const locations = ["New Delhi", "Bangalore", "Pune", "Chennai"];
  const cuisines = ["Indian", "Chinese", "Italian", "Mexican", "Thai", "Japanese", "American"];
  const ratings = ["4.0", "3.5", "3.0"];

  useEffect(() => {
    handleSearch();
  }, [sortBy]); // Re-search when sort changes

  const handleSearch = async () => {
    setLoading(true);
    
    try {
      const params = {};
      
      if (filters.location) params.location = filters.location;
      if (filters.searchQuery) params.name = filters.searchQuery;
      if (filters.cuisine) params.cuisine = filters.cuisine;
      if (filters.minRating) params.minRating = parseFloat(filters.minRating);
      
      const response = await api.get("/restaurants", { params });
      let results = response.data;
      
      // Sort results
      if (sortBy === "rating") {
        results.sort((a, b) => b.rating - a.rating);
      } else if (sortBy === "cost-low") {
        results.sort((a, b) => a.cost.length - b.cost.length);
      } else if (sortBy === "cost-high") {
        results.sort((a, b) => b.cost.length - a.cost.length);
      }
      
      setRestaurants(results);
    } catch (err) {
      console.error("Error fetching restaurants:", err);
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      location: "",
      searchQuery: "",
      cuisine: "",
      minRating: ""
    });
  };

  const applyFilters = () => {
    // Update URL with filters
    const params = new URLSearchParams();
    if (filters.location) params.set("location", filters.location);
    if (filters.searchQuery) params.set("query", filters.searchQuery);
    if (filters.cuisine) params.set("cuisine", filters.cuisine);
    if (filters.minRating) params.set("rating", filters.minRating);
    
    navigate(`/search?${params.toString()}`);
    handleSearch();
  };

  return (
    <div className="search-page">
      <Header />
      
      {/* Search Header */}
      <div className="search-header">
        <div className="search-header-content">
          <Link to="/" className="back-button">
            ← Back to Home
          </Link>
          <h1>Find Your Perfect Meal</h1>
        </div>
      </div>

      <div className="search-container-main">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          <div className="filters-header">
            <h2>Filters</h2>
            <button className="clear-filters" onClick={clearFilters}>
              Clear All
            </button>
          </div>

          <div className="filter-section">
            <label className="filter-label">Search</label>
            <input
              type="text"
              className="filter-input"
              placeholder="Restaurant name..."
              value={filters.searchQuery}
              onChange={(e) => updateFilter("searchQuery", e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
            />
          </div>

          <div className="filter-section">
            <label className="filter-label">Location</label>
            <select
              className="filter-select"
              value={filters.location}
              onChange={(e) => updateFilter("location", e.target.value)}
            >
              <option value="">All Locations</option>
              {locations.map((loc, i) => (
                <option key={i} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <div className="filter-section">
            <label className="filter-label">Cuisine</label>
            <select
              className="filter-select"
              value={filters.cuisine}
              onChange={(e) => updateFilter("cuisine", e.target.value)}
            >
              <option value="">All Cuisines</option>
              {cuisines.map((cuisine, i) => (
                <option key={i} value={cuisine}>{cuisine}</option>
              ))}
            </select>
          </div>

          <div className="filter-section">
            <label className="filter-label">Minimum Rating</label>
            <div className="rating-filters">
              {ratings.map((rating, i) => (
                <button
                  key={i}
                  className={`rating-chip ${filters.minRating === rating ? 'active' : ''}`}
                  onClick={() => updateFilter("minRating", rating)}
                >
                  ⭐ {rating}+
                </button>
              ))}
            </div>
          </div>

          <button className="apply-filters-btn" onClick={applyFilters}>
            Apply Filters
          </button>
        </aside>

        {/* Results Area */}
        <main className="results-area">
          {/* Controls Bar */}
          <div className="controls-bar">
            <div className="results-info">
              <h2>
                {loading ? "Searching..." : `${restaurants.length} Restaurant${restaurants.length !== 1 ? 's' : ''} Found`}
              </h2>
              {filters.location && <span className="location-tag">📍 {filters.location}</span>}
            </div>

            <div className="controls-right">
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="relevance">Sort by: Relevance</option>
                <option value="rating">Sort by: Rating</option>
                <option value="cost-low">Sort by: Cost (Low to High)</option>
                <option value="cost-high">Sort by: Cost (High to Low)</option>
              </select>

              <div className="view-toggle">
                <button
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                >
                  ⊞
                </button>
                <button
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List View"
                >
                  ☰
                </button>
              </div>
            </div>
          </div>

          {/* Results Grid/List */}
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Finding the best restaurants for you...</p>
            </div>
          ) : restaurants.length > 0 ? (
            <div className={`restaurants-${viewMode}`}>
              {restaurants.map((restaurant) => (
                <Link
                  key={restaurant._id}
                  to={`/restaurants/${encodeURIComponent(restaurant.address)}`}
                  className="restaurant-link"
                >
                  <div className={`restaurant-item ${viewMode}`}>
                    <div className="restaurant-image">
                      <img 
                        src={restaurant.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400"} 
                        alt={restaurant.name}
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400";
                        }}
                      />
                      <span className="rating-badge">⭐ {restaurant.rating}</span>
                    </div>
                    <div className="restaurant-info">
                      <h3 className="restaurant-title">{restaurant.name}</h3>
                      <p className="restaurant-cuisine">{restaurant.cuisine}</p>
                      <div className="restaurant-meta">
                        <span className="cost">{restaurant.cost}</span>
                        <span className="address">📍 {restaurant.address}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="no-results-state">
              <div className="no-results-icon">🔍</div>
              <h3>No restaurants found</h3>
              <p>Try adjusting your filters or search terms</p>
              <button className="clear-filters-btn" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default SearchPage;