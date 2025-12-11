import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./HomePage.css";
import Header from "../components/Header";

import banner from "../img/banner.jpg";
import promo from "../img/promo.jpg";
import breakfast from "../img/breakfast.jpg";
import lunch from "../img/lunch.jpg";
import dinner from "../img/dinner.jpg";
import snacks from "../img/snacks.jpg";
import drinks from "../img/drinks.jpg";
import nightlife from "../img/nightlife.jpg";

function HomePage() {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const locations = [    
    "New Delhi",
    "Bangalore",
    "Pune",
    "Chennai",
  ];

  const handleSearch = () => {
    // Build query params for search page
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (searchQuery) params.set("query", searchQuery);
    
    // Navigate to search page
    navigate(`/search?${params.toString()}`);
  };

  const handleQuickSearch = (category) => {
    // Navigate to search page with category/cuisine
    navigate(`/search?cuisine=${category}`);
  };

  return (
    <div className="home">
      <Header />

      {/* TOP BANNER */}
      <div className="banner" style={{ backgroundImage: `url(${banner})` }}>
        <div className="overlay">
          <h1 className="title">Discover the best food & drinks</h1>

          {/* SEARCH BAR */}
          <div className="search-container">
            <select
              className="location-select"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="">Select a location</option>
              {locations.map((loc, i) => (
                <option key={i} value={loc}>{loc}</option>
              ))}
            </select>

            <input
              type="text"
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search for restaurants, cuisines, dishes..."
            />

            <button className="search-btn" onClick={handleSearch}>Search</button>
          </div>
        </div>
      </div>

      {/* MIDDLE PROMO BANNER */}
      <div className="promo-banner">
        <img src={promo} alt="Promo" className="promo-img" />
        <div className="promo-text">
          <h2>India needs oxygen</h2>
          <p>Donate to help provide oxygen concentrators to hospitals</p>
        </div>
      </div>

      {/* QUICK SEARCHES */}
      <div className="quick-section">
        <h2>Quick Searches</h2>
        <p className="sub">Discover restaurants by type of meal</p>

        <div className="category-grid">
          <div className="category-card" onClick={() => handleQuickSearch("Breakfast")}>
            <img src={breakfast} alt="Breakfast" />
            <h3>Breakfast</h3>
          </div>
          <div className="category-card" onClick={() => handleQuickSearch("Lunch")}>
            <img src={lunch} alt="Lunch" />
            <h3>Lunch</h3>
          </div>
          <div className="category-card" onClick={() => handleQuickSearch("Dinner")}>
            <img src={dinner} alt="Dinner" />
            <h3>Dinner</h3>
          </div>
          <div className="category-card" onClick={() => handleQuickSearch("Snacks")}>
            <img src={snacks} alt="Snacks" />
            <h3>Snacks</h3>
          </div>
          <div className="category-card" onClick={() => handleQuickSearch("Drinks")}>
            <img src={drinks} alt="Drinks" />
            <h3>Drinks</h3>
          </div>
          <div className="category-card" onClick={() => handleQuickSearch("Nightlife")}>
            <img src={nightlife} alt="Nightlife" />
            <h3>Nightlife</h3>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;