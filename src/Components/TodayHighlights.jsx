import React, { useState, useEffect } from "react";
import "../assets/css/todayHighlights.css";
import sunrise from "../assets/images/sunrise.png";
import sunset from "../assets/images/sunset.png";
import { IoIosWarning } from "react-icons/io";
import { MdAir, MdWaterDrop } from "react-icons/md";
import apiKeys from "../apiKeys";
import loadingGif from "../assets/gifs/loadingGif.gif";

const TodayHighlights = ({ lat, lon }) => {
  const [alerts, setAlerts] = useState([]);
  const [airQuality, setAirQuality] = useState(null);
  const [humidity, setHumidity] = useState(null);
  const [sunriseTime, setSunriseTime] = useState("");
  const [sunsetTime, setSunsetTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getAQILevel = (aqi) => {
    if (aqi >= 0 && aqi <= 50) {
      return "Good";
    } else if (aqi >= 51 && aqi <= 100) {
      return "Moderate";
    } else if (aqi >= 101 && aqi <= 150) {
      return "Unhealthy for Sensitive Groups";
    } else if (aqi >= 151 && aqi <= 200) {
      return "Unhealthy";
    } else if (aqi >= 201 && aqi <= 300) {
      return "Very Unhealthy";
    } else if (aqi >= 301) {
      return "Hazardous";
    } else {
      return "Unknown";
    }
  };

  const getHumidityLevel = (humidity) => {
    if (humidity <= 30) return "Low";
    if (humidity <= 60) return "Comfortable";
    if (humidity <= 80) return "Moderate";
    return "High";
  };

  const fetchWeatherData = async (lat, lon) => {
    setError(null);

    const apiUrl = `${apiKeys.base}/forecast.json?key=${apiKeys.key}&q=${lat},${lon}&days=1&aqi=yes&alerts=yes`;

    try {
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.error) {
        console.error("API Error:", data.error.message);
        return;
      }

      setHumidity(data.current.humidity);
      setAirQuality(data.current.air_quality["us-epa-index"]);

      setSunriseTime(data.forecast.forecastday[0].astro.sunrise);
      setSunsetTime(data.forecast.forecastday[0].astro.sunset);

      setAlerts(data.alerts?.alert || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching weather data:", error);
      setError(
        error.message || "Failed to fetch weather data. Please try again later."
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    if (lat && lon) {
      fetchWeatherData(lat, lon);
    } else {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeatherData(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error("Error getting location:", error);
          setError(
            "Unable to detect your location. Please enable location services."
          );
          setLoading(false);
        }
      );
    }
  }, [lat, lon]);

  return (
    <div
      className="highlights-card"
      style={{ justifyContent: `${error ? "start" : "center"}` }}
    >
      <h2 className="highlights-title">Today's Highlight</h2>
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
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div className="highlights-grid">
            <div className="highlights-row-1">
              <div className="highlight-box">
                <span>
                  <IoIosWarning size={24} color="#FFA500" />
                  <p className="highlight-label">Alerts</p>
                </span>
                <div className="alerts-container">
                  {alerts.length > 0 ? (
                    alerts.map((alert, index) => (
                      <div key={index} className="alerts-main">
                        <h3 className="rain-h3">{alert.event}:</h3>
                        <p className="alert-time">{alert.headline}</p>
                      </div>
                    ))
                  ) : (
                    <h3 className="rain-h3">No alerts</h3>
                  )}
                </div>
              </div>

              <div className="highlight-box sunrise-box">
                <div className="sunrise">
                  <img src={sunrise} alt="" />
                  <div>
                    <p className="highlight-label">Sunrise</p>
                    <p className="sun-timing">{sunriseTime}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="highlights-row-2">
              <div className="row-2-first">
                <div className="highlight-aqi-box">
                  <span>
                    <MdAir size={24} color="#fff" />
                    <p className="highlight-label">AQI</p>
                  </span>
                  <div className="air-quality-content">
                    <div className="aqi-value">
                      <p className="aqi-number">{airQuality}</p>
                      <span className="aqi-level">
                        {airQuality !== null
                          ? getAQILevel(airQuality)
                          : "Loading..."}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="highlight-humidity-box">
                  <span>
                    <MdWaterDrop size={24} color="#fff" />
                    <p className="highlight-label">Humidity</p>
                  </span>
                  <div className="humidity-content">
                    <h3>
                      {humidity} <span className="humidity-percentage">%</span>
                    </h3>
                    <p className="highlight-description">
                      Humidity is{" "}
                      {humidity !== null
                        ? getHumidityLevel(humidity)
                        : "Loading..."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="highlight-box sunrise-box">
                <div className="sunrise">
                  <img src={sunset} alt="" />
                  <div>
                    <p className="highlight-label">Sunset</p>
                    <p className="sun-timing">{sunsetTime}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodayHighlights;
