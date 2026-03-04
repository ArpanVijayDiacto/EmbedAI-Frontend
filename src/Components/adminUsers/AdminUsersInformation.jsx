import React, { useState } from "react";
import {
    TbArrowLeft,
    TbLayoutDashboard,
    TbDatabase,
} from "../../icons/Icons.jsx";
import NoData from "../../utils/NoData.jsx";

const AdminUsersInformation = ({ user, onBack }) => {
    const [activeTab, setActiveTab] = useState("dashboards");

    if (!user) return null;

    return (
        <div className="flex flex-col h-full bg-white border border-gray-200  shadow-sm overflow-hidden">

            {/* Top Navigation Bar */}
            <div className="flex-none px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                <button
                    onClick={onBack}
                    className="p-2 rounded-md hover:bg-[var(--brand-button-bg-hover-one)] text-gray-600 hover:text-[var(--brand-button-primary-bg)] transition-colors flex items-center gap-2"
                >
                    <TbArrowLeft size={18} />
                    <span className="text-sm font-medium">Back to Users</span>
                </button>
            </div>

            {/* View Header Details */}
            <div className="flex-none px-6 py-6 border-b border-gray-200 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gray-200/80 flex items-center justify-center overflow-hidden shrink-0 border border-gray-200 shadow-sm">
                    {user.profilePic ? (
                        <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-xl font-bold text-[var(--brand-button-primary-bg)]">
                            {user.firstName?.[0]}{user.lastName?.[0]}
                        </span>
                    )}
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">{user.firstName} {user.lastName}</h2>
                    <p className="text-sm text-gray-500">{user.email} • {user.jobTitle}</p>
                    <span className={`inline-block mt-2 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-full ${user.role === "Admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                        {user.role}
                    </span>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex-none px-6 border-b border-gray-200 flex gap-6 bg-white">
                <button
                    onClick={() => setActiveTab("dashboards")}
                    className={`py-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${activeTab === "dashboards" ? "border-[var(--brand-button-primary-bg)] text-[var(--brand-button-primary-bg)]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
                >
                    <TbLayoutDashboard size={16} /> Assigned Dashboards
                </button>
                <button
                    onClick={() => setActiveTab("datasets")}
                    className={`py-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${activeTab === "datasets" ? "border-[var(--brand-button-primary-bg)] text-[var(--brand-button-primary-bg)]" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
                >
                    <TbDatabase size={16} /> Assigned Datasets
                </button>
            </div>

            {/* Tab Content (Scrollable) */}
            <div className="flex-1 overflow-y-scroll p-6 bg-slate-50">
                {activeTab === "dashboards" ? (
                    <NoData message={`dashboards`} />
                ) : (
                    <NoData message={`datasets`} />
                )}
            </div>
        </div>
    );
};

export default AdminUsersInformation;