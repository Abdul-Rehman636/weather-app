import React, { useState, useEffect } from "react";
import "../assets/css/currentLocation.css";
import { GrLocation } from "react-icons/gr";
import { IoRainy, IoSunny, IoSnow, IoThunderstormSharp } from "react-icons/io5";
import { BsCloudsFill, BsCloudFog2Fill } from "react-icons/bs";
import { FiWind } from "react-icons/fi";
import { WiNightAltPartlyCloudy } from "react-icons/wi";
import { GiTornado } from "react-icons/gi";
import apiKeys from "../apiKeys";
import loadingGif from "../assets/gifs/loadingGif.gif";

const CurrentLocation = ({ lat, lon }) => {
  const [unit, setUnit] = useState("°C");
  const [temperature, setTemperature] = useState(null);
  const [feelsLike, setFeelsLike] = useState(null);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [weatherCondition, setWeatherCondition] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleUnitChange = (e) => {
    setUnit(e.target.value);
  };

  const fetchWeatherData = async (lat, lon) => {
    const apiUrl = `${apiKeys.base}/current.json?key=${apiKeys.key}&q=${lat},${lon}`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok)
        throw new Error(
          "Failed to fetch weather data. Please try again later."
        );
      const data = await response.json();

      setCity(data.location.name);
      setCountry(data.location.country);
      setTemperature(
        Math.round(unit === "°C" ? data.current.temp_c : data.current.temp_f)
      );
      setFeelsLike(
        Math.round(
          unit === "°C" ? data.current.feelslike_c : data.current.feelslike_f
        )
      );
      setWeatherCondition(data.current.condition.text);
      setError(null);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching weather data:", error);
      setError("Unable to fetch weather data. Please try again later. 😢");
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition) => {
    switch (condition.toLowerCase()) {
      case "rain":
        return <IoRainy size={152} color="#fff" />;
      case "clear":
        return <IoSunny size={152} color="#fff" />;
      case "snow":
        return <IoSnow size={152} color="#fff" />;
      case "thunderstorm":
        return <IoThunderstormSharp size={152} color="#fff" />;
      case "clouds":
        return <BsCloudsFill size={152} color="#fff" />;
      case "fog":
      case "mist":
        return <BsCloudFog2Fill size={152} color="#fff" />;
      case "wind":
        return <FiWind size={152} color="#fff" />;
      case "tornado":
        return <GiTornado size={152} color="#fff" />;
      default:
        return <WiNightAltPartlyCloudy size={230} color="#fff" />;
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (lat && lon) {
          await fetchWeatherData(lat, lon);
        } else {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
          });
          const { latitude, longitude } = position.coords;
          await fetchWeatherData(latitude, longitude);
        }
      } catch (error) {
        console.error("Error getting location:", error);
        setError(
          "Unable to detect your location. Please enable location services. 😢"
        );
        setLoading(false);
      }
    };

    fetchData();
  }, [lat, lon, unit]);

  return (
    <div
      className="weather-card"
      style={{ justifyContent: `${error ? "start" : "center"}` }}
    >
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
        <div
          style={{
            width: "98%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div className="location-header">
            <span>
              <GrLocation />{" "}
              <p>
                {city}, {country}
              </p>
            </span>
            <select
              className="temp-selector"
              value={unit}
              onChange={handleUnitChange}
            >
              <option value="°C">°C</option>
              <option value="°F">°F</option>
            </select>
          </div>

          <div className="weather-details">
            <div className="date-info">
              <h2>
                {new Date().toLocaleDateString("en-US", { weekday: "long" })}
              </h2>
              <p>
                {new Date().toLocaleDateString("en-US", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="current-weather-icon">
              {getWeatherIcon(weatherCondition)}
            </div>

            <div className="temperature-main">
              <div className="temperature">
                {temperature}
                {unit}
              </div>

              <div className="weather-condition">
                <p className="condition">{weatherCondition}</p>
                <p className="feels-like">
                  Feels like {feelsLike}
                  {unit}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CurrentLocation;
