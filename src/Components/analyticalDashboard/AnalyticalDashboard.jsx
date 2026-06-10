
// AnalyticalDashboard.jsx
import React, { useState } from "react";
import Overview from "./Overview";
import ImpactOverview from "./ImpactOverview";
import LearnerAnalytics from "./LearnerAnalytics"; // Keep this commented until we build it
import { TbTrendingUp, TbUsersGroup } from "react-icons/tb";
import BlueBliss from "../../assets/blueBliss.png";

export default function AnalyticalDashboard() {
    const [timeFilter, setTimeFilter] = useState("This Week");

    const [activeTab, setActiveTab] = useState("Impact");

    const drillDownTabs = [
        { id: "Impact", label: "Impact Overview", icon: <TbTrendingUp size={18} /> },
        { id: "Learners", label: "Learner Analytics", icon: <TbUsersGroup size={18} /> }
    ];

    return (
        <div className="w-full min-h-full pb-4 pt-0  bg-[#F0F1F3] font-poppins relative">

            {/* --- DASHBOARD HEADER & ACTIONS --- */}
            {/* OPTION : 1 */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 px-6 pt-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#282828]">System Analytics</h1>
                    <p className="text-sm text-[#828A9A]">Overview of platform performance and user metrics.</p>
                </div>
        
            </div>

          
            {/* Option : 2 */}
            {/* <div className="flex justify-center items-center mb-8 py-6 bg-[#1E3A6E]">
                <div className="flex flex-col md:flex-row items-center gap-5">
                    <img
                        src={BlueBliss}
                        alt="BlisIQ"
                        className="w-48 h-auto"
                        style={{ mixBlendMode: "screen" }}
                    />
                    <div className="w-px h-12 bg-[#ABCCFF] hidden md:block" />
                    <p className="text-base font-medium text-white max-w-lg leading-relaxed text-center md:text-left">
                        Real-time visibility into learner growth, engagement trends, and educational outcomes to drive organizational success.
                    </p>
                </div>
            </div> */}

            {/* --- LEVEL 1: OVERVIEW (Always Visible) --- */}
            <div className="mb-10 px-4">
                <Overview timeFilter={timeFilter} />
            </div>

            {/* --- LEVEL 2: DRILL-DOWN TABS (FIXED STICKY) --- */}

            <div className="sticky top-0 z-30 bg-[#F0F1F3]/90 backdrop-blur-md pt-4 pb-4 mb-6 w-full transition-all border-b border-gray-200 px-4">
                <div className="flex gap-4 overflow-x-auto">
                    {drillDownTabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-3 text-sm 2xl:text-md  transition-all duration-200 rounded-2xl whitespace-nowrap  ${activeTab === tab.id
                                ? "border-[2px] border-[#ABCCFF] bg-[#E9F1FF] text-[#3A86FF] font-semibold"
                                : "border-[2px] border-transparent text-[#828A9A] hover:bg-[#E9EBED] hover:text-[#282828] font-medium"
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- LEVEL 3: DYNAMIC DRILL-DOWN CONTENT --- */}
            <div className="w-full mb-8 px-4">

                {/* Impact Overview Component */}
                {activeTab === "Impact" && (
                    <div className="w-full animate-fade-in">
                        <ImpactOverview />
                    </div>
                )}

                {/* Learner Analytics Component */}
                {activeTab === "Learners" && (
                    <div className="w-full animate-fade-in">
                        <LearnerAnalytics />
                    </div>
                )}

            </div>

        </div>
    );
}