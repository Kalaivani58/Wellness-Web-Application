import React from "react";
import "./Loader.scss"; 

const Loader: React.FC = () => {
  return (
    <div className="loader-wrapper">
      <div className="typing-indicator">
        <div className="typing-circle"></div>
        <div className="typing-circle"></div>
        <div className="typing-circle"></div>
        <div className="typing-shadow"></div>
        <div className="typing-shadow"></div>
        <div className="typing-shadow"></div>
      </div>
    </div>
  );
};

export default Loader;
