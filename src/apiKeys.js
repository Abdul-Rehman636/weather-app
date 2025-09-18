const apis = {
  base: import.meta.env.VITE_WEATHER_API_BASE || "",
  geocodeBase: import.meta.env.VITE_GEOCODE_BASE || "",
  key: import.meta.env.VITE_WEATHER_API_KEY || "",
};

export default apis;
