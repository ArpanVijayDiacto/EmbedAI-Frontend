import React, { useMemo, useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import jwt_decode from "jwt-decode";

import {
  TbLayoutDashboard,
  TbUser,
  TbUsers,
  TbApps,
  TbPalette,
  TbSettingsCode,
  TbMail,
  TbInfoCircle,
  TbSettings,
  TbDatabase,
  TbChevronDown,
  TbChevronRight,
  TbLogout,
  LiaProjectDiagramSolid,
  TbBrandGoogleAnalytics
} from "../../icons/Icons.jsx";


import { FeatureContext } from "../../context/FeatureContext.jsx";

const ROLES = { SUPER: 0, ADMIN: 1, USER: 2 };

const getCurrentRole = () => {
  try {
    const token = localStorage.getItem("auth");
    if (!token) return ROLES.USER;
    const decoded = jwt_decode(token);
    return typeof decoded?.role === "number" ? decoded.role : ROLES.USER;
  } catch {
    return ROLES.USER;
  }
};

const Sidebar = ({ isCollapsed = false, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const role = getCurrentRole();

  // ─────────────────────────────────────────────
  // Feature flags from FeatureContext
  // ─────────────────────────────────────────────
  const featureCtx = useContext(FeatureContext) || {};
  const featureObject =
    featureCtx && typeof featureCtx === "object"
      ? featureCtx.featureObject || featureCtx
      : {};

  // Raw category values from API:
  // e.g.
  // {
  //   Embed: { DOMO: true, PowerBi: true, Tableau: true },
  //   "AI Flow": { Insights: true, Charts: true },
  //   "AI Chat": { Snowflake: true, ... }
  // }
  const embedRaw =
    featureObject && typeof featureObject === "object"
      ? featureObject["Embed"] ?? featureObject["embed"]
      : undefined;

  const aiChatRaw =
    featureObject && typeof featureObject === "object"
      ? featureObject["AI Chat"] ?? featureObject["AIChat"] ?? featureObject["aiChat"]
      : undefined;

  const aiFlowRaw =
    featureObject && typeof featureObject === "object"
      ? featureObject["AI Flow"] ?? featureObject["AIFlow"] ?? featureObject["aiFlow"]
      : undefined;

  // Helper: determine if a category is "entirely false"
  // Works for:
  //  - category === false        (backend collapsed)
  //  - category is object with all values false
  const isCategoryEntirelyFalse = (cat) => {
    if (cat === false) return true;
    if (cat && typeof cat === "object") {
      const values = Object.values(cat);
      if (values.length === 0) return true;
      return values.every((v) => v === false);
    }
    return false;
  };

  const isEmbedEntirelyFalse = isCategoryEntirelyFalse(embedRaw);
  const isAiChatEntirelyFalse = isCategoryEntirelyFalse(aiChatRaw);
  const isAiFlowEntirelyFalse = isCategoryEntirelyFalse(aiFlowRaw); // kept for future logic if needed

  // ─────────────────────────────────────────────
  // Your rules mapped to sidebar visibility
  // ─────────────────────────────────────────────
  // 1) When Embed is entirely false:
  //    - Hide BI Platforms (Configure)
  //    - Hide Dashboards (Assets)
  const hideBiPlatforms = isEmbedEntirelyFalse;
  const hideDashboards = isEmbedEntirelyFalse;

  // 2) When AI Chat is entirely false (regardless of AI Flow):
  //    - Hide Databases (Configure)
  //    - Hide Datasets (Assets)
  //
  // This covers:
  //   - AI Flow false & AI Chat false
  //   - AI Flow true  & AI Chat false
  // because both have AI Chat = false.
  const hideDatabases = isAiChatEntirelyFalse;
  const hideDatasets = isAiChatEntirelyFalse;

  // only one submenu open at a time: "assets" | "configure" | null
  const [openMenu, setOpenMenu] = useState(null);

  //── Auth & role (LOCKED on first render) ─────────────────────
  const decodedJwt = localStorage.getItem("auth")
    ? jwt_decode(localStorage.getItem("auth"))
    : null;
  const [currentRole] = useState(decodedJwt?.role ?? ROLES.USER); // 0 |1 |2  (frozen)

  const isActive = (path) =>
    typeof path === "string" && location.pathname.startsWith(path);

  const isAssetsChildActive =
    isActive("/dashboard/settings/dashboards") ||
    isActive("/dashboard/settings/datasets") ||
    isActive("/dashboard/user-assets");

  const isConfigureChildActive = isActive("/dashboard/settings/configure");

  const items = useMemo(() => {
    if (role === ROLES.SUPER) {
      return [
        {
          category: "Management",
          items: [
            {
              label: "Manage Organisations",
              navigate: "/dashboard/orgs",
              icon: TbUsers,
            },
          ],
        },
      ];
    }

    if (role === ROLES.ADMIN) {
      const overviewItems = [];

      // ───── Configure parent (BI Platforms + Databases) ─────
      const configureChildren = [];



      if (!hideBiPlatforms) {
        configureChildren.push({
          label: "BI Platfroms",
          navigate: "/dashboard/settings/configure/biPlatforms",
          icon: LiaProjectDiagramSolid,
        });
      }

      if (!hideDatabases) {
        configureChildren.push({
          label: "Databases",
          navigate: "/dashboard/settings/configure/databases",
          icon: TbDatabase,
        });
      }

      if (configureChildren.length > 0) {
        overviewItems.push({
          label: "Configure",
          isParent: true,
          key: "configure",
          icon: TbSettingsCode,
          children: configureChildren,
        });
      }

      // ───── Assets parent (Dashboards + Datasets) ─────
      const assetsChildren = [];

      if (!hideDashboards) {
        assetsChildren.push({
          label: "Dashboards",
          navigate: "/dashboard/settings/dashboards",
          icon: TbLayoutDashboard,
        });
      }

      if (!hideDatasets) {
        assetsChildren.push({
          label: "Datasets",
          navigate: "/dashboard/settings/datasets",
          icon: TbDatabase,
        });
      }

      if (assetsChildren.length > 0) {
        overviewItems.push({
          label: "Assets",
          isParent: true,
          key: "assets",
          icon: TbApps,
          children: assetsChildren,
        });
      }

      return [
        {
          category: "Analytics",
          items: [
            {
              label: "Analytics",
              navigate: "/dashboard/analytics",
              icon: TbBrandGoogleAnalytics,
            },
          ],
        },
        {
          category: "Overview",
          items: overviewItems,
        },
        {
          category: "Management",
          items: [
            {
              label: "Users",
              navigate: "/dashboard/settings/users",
              icon: TbUser,
            },
            {
              label: "Groups",
              navigate: "/dashboard/settings/groups",
              icon: TbUsers,
            },
          ],
        },
        {
          category: "Customization",
          items: [
            {
              label: "Branding",
              navigate: "/dashboard/settings/branding",
              icon: TbPalette,
            },
            {
              label: "SMTP Setup",
              navigate: "/dashboard/settings/smtp-setup",
              icon: TbMail,
            },
          ],
        },
        {
          category: "Information",
          items: [
            { label: "About", navigate: "/dashboard/about", icon: TbInfoCircle },
          ],
        },
      ];
    }

    // Regular USER
    return [
      {
        category: "Overview",
        items: [
          {
            label: "Assets",
            isParent: true,
            key: "assets",
            icon: TbApps,
            children: [
              {
                label: "Dashboards",
                navigate: "/dashboard/settings/add-assets",
                icon: TbLayoutDashboard,
              },
              {
                label: "Datasets",
                navigate: "/dashboard/settings/add-assets",
                icon: TbDatabase,
              },
            ],
          },
        ],
      },
    ];
  }, [role, hideBiPlatforms, hideDashboards, hideDatabases, hideDatasets]);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    localStorage.removeItem("auth");
    navigate("/login");
  };

  return (
    <aside
      className={`${isCollapsed ? "w-16" : "w-52 2xl:w-56"
        } transition-all duration-300 border-r bg-white shadow-lg flex flex-col`}

    >
      <nav
        className={`flex-1 flex flex-col pt-6 overflow-y-auto overflow-x-hidden scrollbar-hide ${isCollapsed ? "px-2" : "px-3 2xl:px-4"
          }`}
      >
        {items.map((category, catIndex) => (
          <div key={`category-${catIndex}`} className="mb-5 2xl:mb-6">
            {!isCollapsed && (
              <h3 className="px-2.5 2xl:px-3 mb-2 text-[11px] 2xl:text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {category.category}
              </h3>
            )}
            {isCollapsed && catIndex > 0 && (
              <div className="mx-auto mb-3 w-8 h-px bg-slate-300"></div>
            )}

            <div className="space-y-1">
              {category.items.map((item, index) => {
                const Icon = item.icon || TbSettings;

                // PARENT WITH SUBMENU
                if (item.isParent) {
                  const parentActive =
                    item.key === "assets"
                      ? isAssetsChildActive
                      : item.key === "configure"
                        ? isConfigureChildActive
                        : false;

                  const isOpen = openMenu === item.key;

                  return (
                    <div
                      key={`parent-${catIndex}-${index}`}
                      className="relative"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (isCollapsed) {
                            const firstChild = item.children?.[0]?.navigate;
                            if (firstChild) navigate(firstChild);
                            return;
                          }
                          setOpenMenu((prev) =>
                            prev === item.key ? null : item.key
                          );
                        }}
                        className={`group w-full relative flex items-center rounded-lg transition-all duration-200 transform
                          ${isCollapsed
                            ? "justify-center p-2.5 2xl:p-3"
                            : "px-3 py-2 2xl:py-2.5"
                          }
                          ${parentActive
                            ? "text-white shadow-md scale-[1.02]"
                            : "text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                          }`}
                        style={
                          parentActive
                            ? { backgroundColor: "var(--brand-button-primary-bg)" }
                            : undefined
                        }
                        aria-expanded={isOpen}
                        aria-controls={`submenu-${item.key}`}
                      >
                        <div
                          className={`flex items-center justify-center transition-all duration-200 ${parentActive
                            ? "text-white"
                            : "text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]"
                            }`}
                        >
                          <Icon className="w-4 h-4 2xl:w-5 2xl:h-5" />
                        </div>

                        {!isCollapsed && (
                          <span
                            className={`ml-3 text-sm 2xl:text-sm font-medium transition-all duration-200 ${parentActive
                              ? "text-white"
                              : "text-slate-700 group-hover:text-[var(--brand-button-text-hover-one)]"
                              }`}
                          >
                            {item.label}
                          </span>
                        )}

                        {!isCollapsed && (
                          <span
                            className={`ml-auto ${parentActive
                              ? "text-white"
                              : "text-slate-400 group-hover:text-[var(--brand-button-text-hover-one)]"
                              }`}
                          >
                            {isOpen ? (
                              <TbChevronDown className="w-3.5 h-3.5 2xl:w-3.5 2xl:h-3.5" />
                            ) : (
                              <TbChevronRight className="w-3.5 h-3.5 2xl:w-3.5 2xl:h-3.5" />
                            )}
                          </span>
                        )}
                      </button>

                      {/* Submenu */}
                      {!isCollapsed && (
                        <div
                          id={`submenu-${item.key}`}
                          className={`
                            overflow-hidden
                            transition-[max-height,opacity,transform] duration-300
                            ${isOpen
                              ? "max-h-64 opacity-100 translate-y-0"
                              : "max-h-0 opacity-0 -translate-y-2"
                            }
                          `}
                        >
                          <div className="pl-4 2xl:pl-5 space-y-0">
                            {item.children?.map((child, cIdx) => {
                              const childActive = isActive(child.navigate);
                              const ChildIcon = child.icon || TbSettings;

                              return (
                                <Link
                                  key={`asset-child-${cIdx}`}
                                  to={child.navigate}
                                  className={`group relative flex items-center rounded-lg transition-all duration-200 transform
                                    px-3 py-2 my-1.5 2xl:my-2
                                    ${childActive
                                      ? "text-white shadow-md scale-[1.02]"
                                      : "text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                                    }`}
                                  style={
                                    childActive
                                      ? { backgroundColor: "var(--brand-button-primary-bg)" }
                                      : undefined
                                  }
                                >
                                  <div
                                    className={`flex items-center justify-center transition-all duration-200 ${childActive
                                      ? "text-white"
                                      : "text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]"
                                      }`}
                                  >
                                    <ChildIcon className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
                                  </div>
                                  <span
                                    className={`ml-3 text-xs 2xl:text-xs font-medium transition-all duration-200 ${childActive
                                      ? "text-white"
                                      : "text-slate-700 group-hover:text-[var(--brand-button-text-hover-one)]"
                                      }`}
                                  >
                                    {child.label}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                // REGULAR ITEM
                const active = isActive(item.navigate);
                return (
                  <Link
                    key={`${item.label}-${catIndex}-${index}`}
                    to={item.navigate || "#"}
                    onClick={() => {
                      setOpenMenu(null);
                    }}
                    className={`group relative flex items-center rounded-lg transition-all duration-200 transform
                      ${isCollapsed
                        ? "justify-center p-2.5 2xl:p-3"
                        : "px-3 py-2 2xl:py-2.5"
                      }
                      ${active
                        ? "text-white shadow-md scale-[1.02]"
                        : "text-slate-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] hover:scale-[1.01] hover:shadow-sm"
                      }`}
                    style={
                      active
                        ? { backgroundColor: "var(--brand-button-primary-bg)" }
                        : undefined
                    }
                  >
                    <div
                      className={`flex items-center justify-center transition-all duration-200 ${active
                        ? "text-white"
                        : "text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)]"
                        }`}
                    >
                      <Icon className="w-4 h-4 2xl:w-5 2xl:h-5" />
                    </div>

                    {!isCollapsed && (
                      <span
                        className={`ml-3 text-sm 2xl:text-sm font-medium transition-all duration-200 ${active
                          ? "text-white"
                          : "text-slate-700 group-hover:text-[var(--brand-button-text-hover-one)]"
                          }`}
                      >
                        {item.label}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout Button */}
      <div
        className={`border-t bg-white ${isCollapsed ? "px-2 py-[0.82rem]" : "px-3 2xl:px-4 py-3"
          }`}
      >
        <button
          onClick={handleLogout}
          className={`group w-full relative flex items-center rounded-lg transition-all duration-200 transform
            ${isCollapsed
              ? "justify-center p-2.5 2xl:p-2.5"
              : "px-3 py-[9px] 2xl:py-[9px]"
            }
            text-red-600 hover:bg-red-100 hover:text-red-700 hover:scale-[1.01] hover:shadow-sm`}
        >
          <div className="flex items-center justify-center transition-all duration-200 text-red-600 group-hover:text-red-700">
            <TbLogout className="w-4 h-4 2xl:w-4 2xl:h-4" />
          </div>

          {!isCollapsed && (
            <span className="ml-3 text-sm 2xl:text-sm font-medium transition-all duration-200 text-red-600 group-hover:text-red-700">
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

