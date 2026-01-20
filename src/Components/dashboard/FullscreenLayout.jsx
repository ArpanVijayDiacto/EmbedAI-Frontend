import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import axios from "axios";
import { baseURL } from "../../constants";
import { FeatureContext } from "../../context/FeatureContext";

const FullscreenLayout = () => {
    const [featureContextValue, setFeatureContextValue] = useState(null);

    useEffect(() => {
        const fetchFeatureContext = async () => {
            try {
                const featureContextResponse = await axios.get(
                    `${baseURL}/v1/features/user/features`
                );
                setFeatureContextValue(featureContextResponse.data);
            } catch (error) {
                console.error("Failed to fetch feature context:", error);
                setFeatureContextValue({}); // fail-safe so page still renders
            }
        };

        fetchFeatureContext();
    }, []);

    return (
        <FeatureContext.Provider value={featureContextValue || {}}>
            {/* Fullscreen container */}
            <div className="h-screen w-screen overflow-hidden bg-white">
                <Outlet />
            </div>
        </FeatureContext.Provider>
    );
};

export default FullscreenLayout;
