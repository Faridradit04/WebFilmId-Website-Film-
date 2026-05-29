import React from "react";
import ReactDOM from "react-dom/client";
import AppRoutes from "./route/AppRoutes";
import "./style.css";
const App = () => {
  return <AppRoutes />;
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
