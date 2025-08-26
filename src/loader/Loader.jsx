import React from 'react';
import './Loader.css'; // Make sure to create this CSS file

const Loader = () => {
    return (
        <div className="loader">
            <div className="loader__bar"></div>
            <div className="loader__bar"></div>
            <div className="loader__bar"></div>
            <div className="loader__bar"></div>
            <div className="loader__bar"></div>
            <div className="loader__ball"></div>
        </div>
    );
};

export default Loader;