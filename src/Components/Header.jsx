import React, { useState, useEffect } from "react";
import "../assets/css/header.css";
import { HiMagnifyingGlass } from "react-icons/hi2";
import apiKeys from "../apiKeys";

const Header = ({ onLocationSelect }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  console.log("loading", loading);

  const fetchSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${apiKeys.base}/search.json?key=${apiKeys.key}&q=${query}`
      );
      const data = await response.json();
      setSuggestions(data);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    fetchSuggestions(query);
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(`${suggestion.name}, ${suggestion.country}`);
    setSuggestions([]);
    onLocationSelect(suggestion.lat, suggestion.lon);
  };

  const formatTime = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";

    hours = hours % 12 || 12;

    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

    return `${hours} : ${formattedMinutes} ${ampm}`;
  };

  const getGreeting = () => {
    const hours = currentTime.getHours();
    if (hours < 12) {
      return "Good Morning";
    } else if (hours >= 12 && hours < 18) {
      return "Good Afternoon";
    } else {
      return "Good Evening";
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="header-main">
      <div className="header-title-div">
        <p className="day-timing">{formatTime(currentTime)}</p>
        <p className="time">{getGreeting()}</p>
      </div>
      <div>
        <div className="search-input-main">
          <HiMagnifyingGlass color="#5E5E5E" size={26} />
          <input
            className="search-input"
            type="text"
            placeholder="Search your location"
            value={searchQuery}
            onChange={handleInputChange}
            onBlur={() => setTimeout(() => setSuggestions([]), 200)}
          />
        </div>
        {suggestions.length > 0 && (
          <div className="suggestions-dropdown">
            {suggestions.map((suggestion, index) => (
              <div
                key={index}
                className="suggestion-item"
                onMouseDown={() => handleSuggestionClick(suggestion)}
              >
                {suggestion.name}, {suggestion.country}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;
