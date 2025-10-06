import React, { useEffect, useState } from "react";
import Sidebar from "../sidebar/Sidebar";
import { Outlet } from "react-router-dom";
import { baseURL } from "../../constants";
import axios from "axios";
import { FeatureContext } from "../../context/FeatureContext";

const Dashboard = ({ children }) => {
  const [action, setAction] = useState(null);
  const [reRenderSidebar, setReRenderSidebar] = useState(false);
  const [featureContextValue, setFeatureContextValue] = useState(null);

  useEffect(() => {
    const fetchFeatureContext = async () => {
      const featureContextResponse = await axios.get(
        `${baseURL}/v1/features/user/features`
      );

      console.log("featureContextResponse", featureContextResponse);
      setFeatureContextValue(featureContextResponse.data);
    };
    fetchFeatureContext();
  }, []);

  return (
    <>
      {featureContextValue && (
        <FeatureContext.Provider value={featureContextValue}>
          {/* <div className="flex h-screen">
            <Sidebar reRenderSidebar={reRenderSidebar} />
            <div className="flex-1 overflow-y-scroll bg-white">
              <Outlet context={[action, setAction, setReRenderSidebar]} />
            </div>
          </div> */}
          <div className="flex h-screen">
            <Sidebar reRenderSidebar={reRenderSidebar} />
            <div className="flex-1 overflow-y-auto  bg-white">
              <Outlet context={[action, setAction, setReRenderSidebar]} />
            </div>
          </div>
        </FeatureContext.Provider>
      )}
    </>
  );
};

export default Dashboard;
