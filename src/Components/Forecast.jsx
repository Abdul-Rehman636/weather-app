import React, { useState, useEffect } from "react";
import "../assets/css/forecast.css";
import borderLine from "../assets/images/border-line.png";
import apiKeys from "../apiKeys";
import loadingGif from "../assets/gifs/loadingGif.gif";
import { IoRainy, IoSunny, IoSnow, IoThunderstormSharp } from "react-icons/io5";
import { BsCloudsFill, BsCloudFog2Fill } from "react-icons/bs";
import { FiWind } from "react-icons/fi";
import { WiNightAltPartlyCloudy } from "react-icons/wi";
import { GiTornado } from "react-icons/gi";

const Forecast = ({ lat, lon }) => {
  const [forecastData, setForecastData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getWeatherIcon = (condition) => {
    switch (condition.toLowerCase()) {
      case "rain":
        return <IoRainy size={72} color="#fff" />;
      case "clear":
        return <IoSunny size={72} color="#fff" />;
      case "snow":
        return <IoSnow size={72} color="#fff" />;
      case "thunderstorm":
        return <IoThunderstormSharp size={72} color="#fff" />;
      case "clouds":
        return <BsCloudsFill size={72} color="#fff" />;
      case "fog":
      case "mist":
        return <BsCloudFog2Fill size={72} color="#fff" />;
      case "wind":
        return <FiWind size={72} color="#fff" />;
      case "tornado":
        return <GiTornado size={72} color="#fff" />;
      default:
        return <WiNightAltPartlyCloudy size={72} color="#fff" />;
    }
  };

  const fetchForecastData = async (lat, lon) => {
    try {
      const apiUrl = `${apiKeys.base}/forecast.json?key=${apiKeys.key}&q=${lat},${lon}&days=3`;

      const response = await fetch(apiUrl);
      if (!response.ok)
        throw new Error(
          "Unable to fetch forecast data. Please try again later."
        );
      const data = await response.json();

      const next3Days = data.forecast.forecastday.slice(0, 3);

      const formattedData = next3Days.map((day, index) => ({
        day:
          index === 0
            ? "Today"
            : new Date(day.date).toLocaleDateString("en-US", {
                weekday: "short",
              }),
        temp: `${Math.round(day.day.avgtemp_c)}°C`,
        icon: getWeatherIcon(day.day.condition.text),
      }));

      setForecastData(formattedData);
      setError(null);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching forecast data:", error);
      setError("Unable to fetch forecast data. Please try again later. 😢");
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (lat && lon) {
          await fetchForecastData(lat, lon);
        } else {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
          });
          const { latitude, longitude } = position.coords;
          await fetchForecastData(latitude, longitude);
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
  }, [lat, lon]);

  return (
    <div
      className="forecast-container"
      style={{ justifyContent: `${error ? "start" : "center"}` }}
    >
      <h3 className="forecast-title">3 Days Forecast</h3>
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
        <div className="forecast-cards">
          {forecastData.map((day, index) => (
            <div key={index} className="forecast-card">
              <div>
                <p className="day">{day.day}</p>
                <img src={borderLine} alt="" />
              </div>
              <span className="weather-icon">{day.icon}</span>
              <p className="fore-temperature">{day.temp}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Forecast;
