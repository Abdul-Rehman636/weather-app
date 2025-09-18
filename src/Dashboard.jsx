import React, { useState } from "react";
import "./assets/css/dashboard.css";
import Header from "./Components/Header";
import CurrentLocation from "./Components/CurrentLocation";
import TodayHighlights from "../src/Components/TodayHighlights";
import OtherCountries from "./Components/OtherCountries";
import Forecast from "./Components/Forecast";

const Dashboard = () => {
  const [lat, setLat] = useState(null);
  const [lon, setLon] = useState(null);

  const handleLocationSelect = (lat, lon) => {
    setLat(lat);
    setLon(lon);
  };

  return (
    <div>
      <Header onLocationSelect={handleLocationSelect} />
      <div className="cards-main">
        <div className="first-column">
          <CurrentLocation lat={lat} lon={lon} />
          <div className="forecast1-other-main">
            <Forecast lat={lat} lon={lon} />
          </div>
          <div className="highlights1-other-main">
            <TodayHighlights lat={lat} lon={lon} />
          </div>
        </div>
        <div className="second-column">
          <div className="highlights2-other-main">
            <TodayHighlights lat={lat} lon={lon} />
          </div>
          <div className="forecast2-other-main">
            <Forecast lat={lat} lon={lon} />
          </div>
          <OtherCountries />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
