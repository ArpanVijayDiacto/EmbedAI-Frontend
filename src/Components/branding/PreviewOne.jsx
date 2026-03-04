

// PreviewOne.jsx
import React from "react";

/* icons */
import {
    TbBell,
    TbSettings,
    TbMenuDeep,
    TbLayoutDashboard,
    TbUser,
    TbUsers,
    TbApps,
    TbPalette,
    TbSettingsCode,
    TbMail,
    TbInfoCircle,
    TbDatabase,
    TbChevronDown,
    TbChevronRight,
    TbChevronsRight,
    TbChevronsLeft,
    TbChevronLeft,
    TbLogout,
    TbGitFork,
    TbPlus,
    TbDotsVertical,
    TbChevronRight as TbChevronRightSmall,
} from "../../icons/Icons.jsx";

/* assets */
import CompanyLogo from "../../assets/companyLogo.png";
import User from "../../assets/man.png";

import SnowflakeLogo from "../../assets/snowflake.png";
import MySQLLogo from "../../assets/mysqllogo3.png";
import MsSQLLogo from "../../assets/MsSql.png";
import LakehouseLogo from "../../assets/lakehouse.png";
import ClickhouseLogo from "../../assets/clickhouse_logo.png";
import ExcelLogo from "../../assets/excel.png";

/* fallback defaults (in case themeVars not passed) */
import {
    brand_button_primary_bg,
    brand_button_bg_hover_one,
    brand_button_bg_hover_two,
    brand_button_text_hover_one,
} from "../branding/Branding.jsx";

const PreviewOne = ({ themeVars, logoSrc }) => {
    const resolvedVars =
        themeVars ||
        ({
            "--brand-button-primary-bg": brand_button_primary_bg,
            "--brand-button-bg-hover-one": brand_button_bg_hover_one,
            "--brand-button-bg-hover-two": brand_button_bg_hover_two,
            "--brand-button-text-hover-one": brand_button_text_hover_one,
        });



    // Dummy dataset entries (UI-only)
    const dummyRows = [
        { id: "1", label: "Snowflake", logo: SnowflakeLogo, primaryText: "Customer_360", assetType: "single", createdAt: "2025-12-18T10:20:00Z" },
        { id: "2", label: "MySQL", logo: MySQLLogo, primaryText: "orders_fact", assetType: "single", createdAt: "2025-12-22T07:10:00Z" },
        { id: "3", label: "MSSQL", logo: MsSQLLogo, primaryText: "Finance_Reporting_View", assetType: "combined", createdAt: "2025-12-27T13:45:00Z" },
        { id: "4", label: "Lakehouse", logo: LakehouseLogo, primaryText: "events_stream_daily", assetType: "single", createdAt: "2025-12-29T09:05:00Z" },
        { id: "5", label: "Excel", logo: ExcelLogo, primaryText: "Q4_Revenue_Upload", assetType: "single", createdAt: "2026-01-01T16:40:00Z" },
        { id: "6", label: "Clickhouse", logo: ClickhouseLogo, primaryText: "clicks_aggregate_7d", assetType: "combined", createdAt: "2026-01-02T11:00:00Z" },
    ];

    // Dummy pagination (UI-only)
    const page = 1;
    const pageSize = 5;
    const totalItems = dummyRows.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const displayRows = dummyRows.slice(0, pageSize);

    const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
    const endItem = Math.min(totalItems, page * pageSize);

    const getPageButtonClass = (n) =>
        page === n
            ? `
        relative z-10 inline-flex items-center
        px-4 py-2 text-sm font-semibold border-r
        bg-[var(--brand-button-primary-bg)] text-white
      `
            : `
        relative inline-flex items-center
        px-4 py-2 text-sm font-semibold border-r
        text-gray-900 inset-ring inset-ring-gray-300
        hover:bg-[var(--brand-button-bg-hover-one)]
        hover:text-[var(--brand-button-text-hover-one)]
      `;

    return (
        <div className="h-full w-full flex flex-col bg-white" style={resolvedVars}>
            {/* Preview header */}
            <div className="sticky top-0 z-20 bg-white border-b border-gray-200">
                <div className="px-4 py-3">
                    <div className="flex flex-col space-y-3 lg:flex-row lg:items-center lg:justify-center lg:space-y-0">
                        <div className="text-center">
                            <h1 className="text-lg 2xl:text-xl font-semibold text-gray-900 tracking-normal">
                                Preview
                            </h1>
                            <p className="mt-1 text-xs 2xl:text-sm text-gray-500">
                                Please hit "Save" to apply these changes.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navbar */}
            <nav className="bg-white border-b px-4 py-2 flex items-center justify-between h-12">
                <div className="flex items-center min-w-0">
                    <button
                        type="button"
                        className="mr-4 p-2 rounded-md hover:bg-gray-100 transition-all duration-200 flex items-center justify-center"
                        aria-label="Menu"
                    >
                        <TbMenuDeep className="w-5 h-5" />
                    </button>

                    <img
                        src={logoSrc || CompanyLogo}
                        alt="Company logo"
                        className="h-7 w-auto"
                    />

                    <div className="h-6 w-px bg-gray-300 mx-4 hidden sm:block" />

                    <div className="hidden sm:flex flex-col min-w-0">
                        <span className="flex items-center gap-1 text-sm 2xl:text-base font-medium text-gray-800 capitalize truncate">
                            Welcome, User! <span className="text-lg leading-none">👋</span>
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        className="p-2 rounded-full hover:bg-gray-100 relative transition-colors duration-200"
                        aria-label="Notifications"
                    >
                        <TbBell className="w-5 h-5" />
                        <span className="absolute -top-0 -right-0 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">
                            3
                        </span>
                    </button>

                    <button
                        type="button"
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                        aria-label="Settings"
                    >
                        <TbSettings className="w-5 h-5" />
                    </button>

                    <button
                        type="button"
                        className="rounded-full hover:ring-2 hover:ring-blue-100 focus:outline-none transition-all duration-200"
                        aria-label="Profile"
                    >
                        <img
                            src={User}
                            alt="avatar"
                            className="h-8 w-8 rounded-full cursor-pointer"
                        />
                    </button>
                </div>
            </nav>

            {/* Main area */}
            <div className="flex flex-1 border-b">
                {/* Sidebar (unchanged) */}
                <aside className="w-52 2xl:w-56 border-r bg-white flex flex-col">
                    <nav className="flex-1 flex flex-col pt-6 overflow-y-auto overflow-x-hidden scrollbar-hide px-3 2xl:px-4">
                        {/* Overview */}
                        <div className="mb-5 2xl:mb-6">
                            <h3 className="px-2.5 2xl:px-3 mb-2 text-[11px] 2xl:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Overview
                            </h3>

                            <div className="space-y-1">
                                {/* Configure — COLLAPSED */}
                                <button
                                    type="button"
                                    className="group w-full relative flex items-center rounded-lg transition-all duration-200 transform px-3 py-2 2xl:py-2.5
                  text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                                    aria-expanded="false"
                                >
                                    <div className="flex items-center justify-center transition-all duration-200 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]">
                                        <TbSettingsCode className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                    </div>
                                    <span className="ml-3 text-sm 2xl:text-sm font-medium transition-all duration-200">
                                        Configure
                                    </span>
                                    <span className="ml-auto text-slate-400 group-hover:text-[var(--brand-button-text-hover-one)]">
                                        <TbChevronRight className="w-3.5 h-3.5" />
                                    </span>
                                </button>

                                {/* Assets — OPEN */}
                                <div className="relative">
                                    <button
                                        type="button"
                                        className="group w-full relative flex items-center rounded-lg transition-all duration-200 transform px-3 py-2 2xl:py-2.5
                    text-white shadow-md scale-[1.02]"
                                        style={{ backgroundColor: "var(--brand-button-primary-bg)" }}
                                        aria-expanded="true"
                                    >
                                        <div className="flex items-center justify-center transition-all duration-200 text-white">
                                            <TbApps className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                        </div>
                                        <span className="ml-3 text-sm 2xl:text-sm font-medium transition-all duration-200 text-white">
                                            Assets
                                        </span>
                                        <span className="ml-auto text-white">
                                            <TbChevronDown className="w-3.5 h-3.5" />
                                        </span>
                                    </button>

                                    <div className="overflow-hidden transition-[max-height,opacity,transform] duration-300 max-h-64 opacity-100 translate-y-0">
                                        <div className="pl-4 2xl:pl-5 space-y-0">
                                            {/* Dashboards active */}
                                            <button
                                                type="button"
                                                className="group relative flex w-full items-center rounded-lg transition-all duration-200 transform px-3 py-2 my-1.5 2xl:my-2
                        text-white shadow-md scale-[1.02]"
                                                style={{ backgroundColor: "var(--brand-button-primary-bg)" }}
                                            >
                                                <div className="flex items-center justify-center transition-all duration-200 text-white">
                                                    <TbLayoutDashboard className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
                                                </div>
                                                <span className="ml-3 text-xs 2xl:text-xs font-medium transition-all duration-200 text-white">
                                                    Dashboards
                                                </span>
                                            </button>

                                            {/* Datasets normal */}
                                            <button
                                                type="button"
                                                className="group relative flex w-full items-center rounded-lg transition-all duration-200 transform px-3 py-2 my-1.5 2xl:my-2
                        text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                                            >
                                                <div className="flex items-center justify-center transition-all duration-200 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]">
                                                    <TbDatabase className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
                                                </div>
                                                <span className="ml-3 text-xs 2xl:text-xs font-medium transition-all duration-200">
                                                    Datasets
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Management */}
                        <div className="mb-5 2xl:mb-6">
                            <h3 className="px-2.5 2xl:px-3 mb-2 text-[11px] 2xl:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Management
                            </h3>

                            <div className="space-y-1">
                                <button
                                    type="button"
                                    className="group relative flex w-full items-center rounded-lg transition-all duration-200 transform px-3 py-2 2xl:py-2.5
                  text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                                >
                                    <div className="flex items-center justify-center transition-all duration-200 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]">
                                        <TbUser className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                    </div>
                                    <span className="ml-3 text-sm 2xl:text-sm font-medium">
                                        Manage Users
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    className="group relative flex w-full items-center rounded-lg transition-all duration-200 transform px-3 py-2 2xl:py-2.5
                  text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                                >
                                    <div className="flex items-center justify-center transition-all duration-200 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]">
                                        <TbUsers className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                    </div>
                                    <span className="ml-3 text-sm 2xl:text-sm font-medium">
                                        Manage Groups
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* Customization */}
                        <div className="mb-5 2xl:mb-6">
                            <h3 className="px-2.5 2xl:px-3 mb-2 text-[11px] 2xl:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Customization
                            </h3>

                            <div className="space-y-1">
                                <button
                                    type="button"
                                    className="group relative flex w-full items-center rounded-lg transition-all duration-200 transform px-3 py-2 2xl:py-2.5
                  text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                                >
                                    <div className="flex items-center justify-center transition-all duration-200 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]">
                                        <TbPalette className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                    </div>
                                    <span className="ml-3 text-sm 2xl:text-sm font-medium">
                                        Branding
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    className="group relative flex w-full items-center rounded-lg transition-all duration-200 transform px-3 py-2 2xl:py-2.5
                  text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                                >
                                    <div className="flex items-center justify-center transition-all duration-200 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]">
                                        <TbMail className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                    </div>
                                    <span className="ml-3 text-sm 2xl:text-sm font-medium">
                                        SMTP Setup
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* Information */}
                        <div className="mb-5 2xl:mb-6">
                            <h3 className="px-2.5 2xl:px-3 mb-2 text-[11px] 2xl:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                Information
                            </h3>

                            <div className="space-y-1">
                                <button
                                    type="button"
                                    className="group relative flex w-full items-center rounded-lg transition-all duration-200 transform px-3 py-2 2xl:py-2.5
                  text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                                >
                                    <div className="flex items-center justify-center transition-all duration-200 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]">
                                        <TbInfoCircle className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                    </div>
                                    <span className="ml-3 text-sm 2xl:text-sm font-medium">
                                        About
                                    </span>
                                </button>
                            </div>
                        </div>
                    </nav>

                    {/* Logout */}
                    <div className="border-t bg-white px-3 2xl:px-4 py-3">
                        <button
                            type="button"
                            className="group w-full relative flex items-center rounded-lg transition-all duration-200 transform px-3 py-[9px]
              text-red-600 hover:bg-red-100 hover:text-red-700 hover:scale-[1.01] hover:shadow-sm"
                        >
                            <div className="flex items-center justify-center transition-all duration-200 text-red-600 group-hover:text-red-700">
                                <TbLogout className="w-4 h-4" />
                            </div>
                            <span className="ml-3 text-sm font-medium">Logout</span>
                        </button>
                    </div>
                </aside>

                {/* Body */}
                <main className="flex-1 min-w-0 overflow-auto bg-white">
                    {/* Assets shell (Datasets) — matches real UI */}
                    <div className="h-full flex flex-col bg-white">
                        {/* Assets header (sticky within main content) */}
                        <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
                            <div className="px-4 py-3">
                                <div className="flex flex-col space-y-3 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-shrink-0">
                                                <div
                                                    className="w-10 h-10 rounded-md flex items-center justify-center shadow-lg"
                                                    style={{ backgroundColor: "var(--brand-button-primary-bg)" }}
                                                >
                                                    <TbApps className="w-5 h-5 text-white" />
                                                </div>
                                            </div>
                                            <div>
                                                <h1 className="text-lg 2xl:text-xl font-semibold text-gray-900 tracking-normal">
                                                    Assets
                                                </h1>
                                                <p className="mt-1 text-xs 2xl:text-sm text-gray-500">
                                                    Datasets
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex-shrink-0 flex items-center space-x-2">
                                        <button
                                            type="button"
                                            className="
                        group inline-flex items-center px-4 py-2
                        rounded-md bg-white
                        hover:bg-[var(--brand-button-bg-hover-one)]
                        text-[var(--brand-button-primary-bg)]
                        border border-[var(--brand-button-primary-bg)]
                        transition-all duration-200
                      "
                                        >
                                            <TbGitFork className="w-4 h-4 mr-2" />
                                            <span className="text-sm 2xl:text-sm">Combine datasets</span>
                                        </button>

                                        <button
                                            type="button"
                                            className="
                        group inline-flex items-center px-4 py-2
                        rounded-md shadow-md
                        bg-[var(--brand-button-primary-bg)]
                        hover:bg-[var(--brand-button-bg-hover-two)]
                        text-white font-medium
                        hover:shadow-lg
                        transition-all duration-200
                      "
                                        >
                                            <TbPlus className="w-4 h-4 mr-2" />
                                            <span className="text-sm 2xl:text-sm">Add</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Datasets list body */}
                        <div className="flex-1 overflow-y-auto px-4 py-4 bg-slate-50">
                            <div className="space-y-3">
                                {displayRows.map((r) => (
                                    <div
                                        key={r.id}
                                        className="flex items-center gap-4 px-4 py-3 bg-white border border-gray-200 rounded hover:shadow-sm transition-shadow"
                                    >
                                        <div className="flex items-center gap-4 flex-1 min-w-0">
                                            <div className="flex items-center justify-center w-9 h-9 2xl:w-11 2xl:h-11 bg-gray-50 overflow-hidden flex-shrink-0">
                                                {r.logo ? (
                                                    <img
                                                        src={r.logo}
                                                        alt={r.label}
                                                        className="w-5 h-5 2xl:w-6 2xl:h-6 object-contain"
                                                    />
                                                ) : (
                                                    <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
                                                        {r.label.slice(0, 3)}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="text-[9px] 2xl:text-[10px] font-medium text-gray-500 uppercase tracking-wide">
                                                    Dataset name
                                                </p>
                                                <p className="text-sm 2xl:text-base font-medium text-gray-800 truncate tracking-wide">
                                                    {r.primaryText}
                                                </p>
                                            </div>

                                            <div className="hidden sm:flex flex-col items-start w-36 2xl:w-44 flex-shrink-0">
                                                <p className="text-[9px] 2xl:text-[10px] font-medium text-gray-500 uppercase tracking-wide">
                                                    Asset type
                                                </p>
                                                <p className="text-sm 2xl:text-sm text-gray-700 truncate">
                                                    {r.assetType === "combined" ? "Combined" : "Single"}
                                                </p>
                                            </div>

                                            {/* <div className="hidden sm:flex flex-col items-start flex-1 min-w-0">
                                                <p className="text-[9px] 2xl:text-[10px] font-medium text-gray-500 uppercase tracking-wide">
                                                    Created at
                                                </p>
                                                <p className="text-sm 2xl:text-sm text-gray-700 truncate">
                                                    {new Date(r.createdAt).toLocaleString()}
                                                </p>
                                            </div> */}
                                        </div>

                                        <div className="flex-shrink-0 flex items-center gap-2">
                                            {/* INTERACT button lookalike */}
                                            <button
                                                type="button"
                                                className="
                        group inline-flex items-center px-4 py-2
                        rounded-md shadow-md
                        bg-[var(--brand-button-primary-bg)]
                        hover:bg-[var(--brand-button-bg-hover-two)]
                        text-white font-medium text-xs
                        hover:shadow-lg
                        transition-all duration-200
                      "
                                            >
                                                INTERACT
                                            </button>

                                            {/* menu icon only (no dropdown in preview) */}
                                            <button
                                                type="button"
                                                className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors duration-200"
                                                aria-label="Menu"
                                            >
                                                <TbDotsVertical className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>


                        {/* Pagination (sticky bottom within main) */}
                        <div className="sticky bottom-0 z-10 bg-white border-t border-gray-200">
                            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
                                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm text-gray-700">
                                            Showing <span className="font-medium">{startItem}</span> to{" "}
                                            <span className="font-medium">{endItem}</span> of{" "}
                                            <span className="font-medium">{totalItems}</span> results
                                        </p>
                                    </div>

                                    <div>
                                        <nav
                                            aria-label="Pagination"
                                            className="isolate inline-flex -space-x-px rounded-md shadow-xs border"
                                        >
                                            <button
                                                type="button"
                                                className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 inset-ring inset-ring-gray-300 border-r
                          hover:bg-[var(--brand-button-bg-hover-one)]
                          hover:text-[var(--brand-button-text-hover-one)]
                          disabled:opacity-50 disabled:cursor-not-allowed"

                                            >
                                                <span className="sr-only">First</span>
                                                <TbChevronsLeft className="size-5" />
                                            </button>

                                            <button
                                                type="button"
                                                className="relative inline-flex items-center px-2 py-2 text-gray-400 inset-ring inset-ring-gray-300 border-r
                          hover:bg-[var(--brand-button-bg-hover-one)]
                          hover:text-[var(--brand-button-text-hover-one)]
                          disabled:opacity-50 disabled:cursor-not-allowed"

                                            >
                                                <span className="sr-only">Previous</span>
                                                <TbChevronLeft className="size-5" />
                                            </button>

                                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                                                <button
                                                    key={n}
                                                    type="button"
                                                    className={getPageButtonClass(n)}
                                                >
                                                    {n}
                                                </button>
                                            ))}

                                            <button
                                                type="button"
                                                className="relative inline-flex items-center px-2 py-2 text-gray-400 inset-ring inset-ring-gray-300 border-r
                          hover:bg-[var(--brand-button-bg-hover-one)]
                          hover:text-[var(--brand-button-text-hover-one)]
                          disabled:opacity-50 disabled:cursor-not-allowed"

                                            >
                                                <span className="sr-only">Next</span>
                                                <TbChevronRight className="size-5" />
                                            </button>

                                            <button
                                                type="button"
                                                className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 inset-ring inset-ring-gray-300
                          hover:bg-[var(--brand-button-bg-hover-one)]
                          hover:text-[var(--brand-button-text-hover-one)]
                          disabled:opacity-50 disabled:cursor-not-allowed"

                                            >
                                                <span className="sr-only">Last</span>
                                                <TbChevronsRight className="size-5" />
                                            </button>
                                        </nav>
                                    </div>
                                </div>

                                {/* Mobile fallback (static) */}
                                <div className="flex flex-1 justify-between sm:hidden">
                                    <button
                                        type="button"

                                        className="relative inline-flex items-center rounded-md border border-gray-300
                      bg-white px-4 py-2 text-sm font-medium text-gray-700
                      hover:bg-[var(--brand-button-bg-hover-one)]
                      hover:text-[var(--brand-button-text-hover-one)]
                      disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        type="button"

                                        className="relative ml-3 inline-flex items-center rounded-md border border-gray-300
                      bg-white px-4 py-2 text-sm font-medium text-gray-700
                      hover:bg-[var(--brand-button-bg-hover-one)]
                      hover:text-[var(--brand-button-text-hover-one)]
                      disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default PreviewOne;
