import React, { useState, useEffect } from "react";
import "../assets/css/otherCountries.css";
import { IoRainy, IoSunny, IoSnow, IoThunderstormSharp } from "react-icons/io5";
import { BsCloudsFill, BsCloudFog2Fill } from "react-icons/bs";
import { FiWind } from "react-icons/fi";
import { WiNightAltPartlyCloudy } from "react-icons/wi";
import { GiTornado } from "react-icons/gi";
import apiKeys from "../apiKeys";
import loadingGif from "../assets/gifs/loadingGif.gif";

const OtherCountries = () => {
  const [countriesData, setCountriesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getWeatherIcon = (condition) => {
    switch (condition.toLowerCase()) {
      case "rain":
        return <IoRainy size={98} color="#fff" />;
      case "clear":
        return <IoSunny size={98} color="#fff" />;
      case "snow":
        return <IoSnow size={98} color="#fff" />;
      case "thunderstorm":
        return <IoThunderstormSharp size={98} color="#fff" />;
      case "clouds":
        return <BsCloudsFill size={98} color="#fff" />;
      case "fog":
      case "mist":
        return <BsCloudFog2Fill size={98} color="#fff" />;
      case "wind":
        return <FiWind size={98} color="#fff" />;
      case "tornado":
        return <GiTornado size={98} color="#fff" />;
      default:
        return <WiNightAltPartlyCloudy size={108} color="#fff" />;
    }
  };

  const fetchRandomCountries = async () => {
    try {
      const response = await fetch("https://restcountries.com/v3.1/all");
      if (!response.ok)
        throw new Error(
          "Failed to fetch countries at the moment. Please try again later."
        );
      const data = await response.json();
      const randomCountries = data.sort(() => 0.5 - Math.random()).slice(0, 16);
      return randomCountries.map((country) => ({
        city: country.capital?.[0] || "Unknown",
        country: country.name.common,
      }));
    } catch (error) {
      console.error("Error fetching countries:", error);
      setError(
        "Unable to fetch countries at the moment. Please try again later. 😢"
      );
      return [];
    }
  };

  const fetchWeatherData = async (city, country) => {
    const apiUrl = `${apiKeys.base}/current.json?key=${apiKeys.key}&q=${city},${country}`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error("Failed to fetch weather data");
      const data = await response.json();
      return {
        name: country,
        city: city,
        weather: data.current.condition.text,
        temp: `${Math.round(data.current.temp_c)}°`,
      };
    } catch (error) {
      console.error("Error fetching weather data:", error);
      return null;
    }
  };

  useEffect(() => {
    const fetchAllCountriesData = async () => {
      try {
        const randomCountries = await fetchRandomCountries();
        if (randomCountries.length === 0) {
          setLoading(false);
          return;
        }

        const data = await Promise.all(
          randomCountries.map(async (country) => {
            return await fetchWeatherData(country.city, country.country);
          })
        );

        const validData = data.filter((item) => item !== null);
        if (validData.length === 0) {
          setError("Unable to fetch weather data. Please try again later. 😢");
        } else {
          setError(null);
        }

        setCountriesData(validData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching all data:", error);
        setError("Something went wrong 😢");
        setLoading(false);
      }
    };

    fetchAllCountriesData();
  }, []);

  return (
    <div
      className="other-countries"
      style={{ justifyContent: `${error ? "start" : "center"}` }}
    >
      <div className="header">
        <h3>Other Countries</h3>
      </div>
      {loading ? (
        <div className="loading-spinner">
          <img src={loadingGif} alt="Loading..." style={{ width: "150px" }} />
        </div>
      ) : error ? (
        <div
          style={{
            color: "white",
            fontSize: "18px",
            textAlign: "center",
            marginTop: "40px",
          }}
        >
          {error}
        </div>
      ) : (
        <div className="countries-list">
          {countriesData.map((country, index) => (
            <div key={index} className="country-card">
              <div className="country-info">
                <p className="country-name">{country.name}</p>
                <h2 className="city-name">{country.city}</h2>
                <p className="weather-status">{country.weather}</p>
              </div>
              <span className="weather-type">
                {getWeatherIcon(country.weather)}
              </span>
              <div className="weather-info">
                <h2 className="current-temp">{country.temp}</h2>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OtherCountries;
