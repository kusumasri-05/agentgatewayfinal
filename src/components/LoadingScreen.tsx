import React from "react";
import "./LoadingScreen.css";

interface LoadingScreenProps {
  description?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ description = "" }) => {
  return (
    <div className="cssloader">
      <div className="triangle1"></div>
      <div className="triangle2"></div>
      <p className="text">{description}</p>
    </div>
  );
};

export default LoadingScreen;
