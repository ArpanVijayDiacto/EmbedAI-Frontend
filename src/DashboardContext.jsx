import React, { createContext, useState } from 'react';

export const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
    const [allDashboards, setAllDashboards] = useState([]);
    const [allFilteredDashboards, setAllFilteredDashboards] = useState([]);
    const [allDashboardList, setAllDashboardList] = useState([]);
    const [allSecondarySidebarContent, setAllSecondarySidebarContent] = useState({});

    return (
        <DashboardContext.Provider value={{
            allDashboards,
            allFilteredDashboards,
            allDashboardList,
            allSecondarySidebarContent,
            setAllDashboards,
            setAllFilteredDashboards,
            setAllDashboardList,
            setAllSecondarySidebarContent
        }}>
            {children}
        </DashboardContext.Provider>
    );
};
