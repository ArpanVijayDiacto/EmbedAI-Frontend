// UsersDashboardTab.jsx  (parent)
import React, { useContext, useState } from 'react';
import { IconLayoutDashboard, IconDatabase, IconFileText } from '@tabler/icons-react';
import { useTheme } from '../../ThemeContext';


import UsersDashboards from './UsersDashboards';
import UsersDatasets from './UsersDatasets';
import UsersDocuments from './UsersDocuments';
import { FeatureContext } from '../../context/FeatureContext';


export default function UsersDashboardTab() {
    const { selectedColor } = useTheme();

    const featureObject = useContext(FeatureContext)
      
      const tabs = []
      if(featureObject["Embed"]){
        tabs.push('Dashboards')
      }
    
      if(featureObject["AI Chat"]){
        tabs.push('Datasets')
      }
      console.log("tabs" , tabs)
      const [primaryActiveTab, setPrimaryActiveTab] = useState(tabs[0]);
    // const [primaryActiveTab, setPrimaryActiveTab] = useState('Dashboards');

    return (
        <div className="py-8 px-10">
            {/* ---- GLOBAL HEADER ---- */}
            <label className="px-3 text-2xl font-medium text-gray-900">Assets</label>

            <div className="flex items-center justify-between py-2 border-b mb-2">
                <div className="flex space-x-1 bg-gray-100 p-1 rounded-md">
                    {tabs.map(tab => {
                        const Icon =
                            tab === 'Dashboards' ? IconLayoutDashboard :
                                tab === 'Datasets' ? IconDatabase :
                                    IconFileText;
                        const active = primaryActiveTab === tab;
                        return (
                            <button
                                key={tab}
                                onClick={() => setPrimaryActiveTab(tab)}
                                className={`flex items-center px-3 py-2 text-sm rounded-md space-x-1 transition
                   ${active
                                        ? `bg-white text-${selectedColor}-600 font-semibold shadow`
                                        : 'text-gray-700 hover:bg-white'}`}>
                                <Icon size={16} />
                                <span>{tab}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ---- TAB BODY ---- */}
            {primaryActiveTab === 'Dashboards' && <UsersDashboards />}
            {primaryActiveTab === 'Datasets' && <UsersDatasets />}
            {/* {primaryActiveTab === 'Documents' && <UsersDocuments />} */}
        </div>
    );
}
