import React, { useState } from 'react';
import Sidebar from '../sidebar/Sidebar';
import { Outlet } from 'react-router-dom';

const Dashboard = ({ children }) => {
    const [action, setAction] = useState(null);
    const [reRenderSidebar , setReRenderSidebar] = useState(false);
    return (
        <div className="flex h-screen">
            <Sidebar reRenderSidebar={reRenderSidebar} />
            <div className="flex-1 overflow-y-scroll bg-white">
                <Outlet context={[action, setAction ,setReRenderSidebar]}  />
            </div>
        </div>
    );
};

export default Dashboard;


