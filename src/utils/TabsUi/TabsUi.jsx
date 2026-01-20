// TabsUi.jsx
import React from "react";
import {
    brand_button_primary_bg,
    brand_button_bg_hover_one,
    brand_button_bg_hover_two,
    brand_button_text_hover_one,
} from '../../Components/branding/Branding';

/**
 * Generic segmented tabs.
 *
 * props:
 *  - tabs: [{ id, label }]
 *  - activeId: string
 *  - onChange: (id) => void
 */
const TabsUi = ({ tabs = [], activeId, onChange }) => {
    if (!tabs || tabs.length === 0) return null;

    const activeIndexRaw = tabs.findIndex((t) => t.id === activeId);
    const activeIndex = activeIndexRaw === -1 ? 0 : activeIndexRaw;
    const segmentWidth = `${100 / tabs.length}%`;

    return (
        <div
            className="relative inline-flex items-stretch rounded-[9px] p-[2px]"
            style={{
                // background similar to #dadadb but brand-ish
                background:
                    brand_button_bg_hover_one ||
                    "linear-gradient(135deg, #dadadb 0%, #e5e7eb 100%)",
            }}
        >
            {/* Indicator */}
            <div
                className="absolute top-[2px] bottom-[2px] rounded-[7px] transition-all duration-200"
                style={{
                    width: segmentWidth,
                    transform: `translateX(${activeIndex * 100}%)`,
                    backgroundColor: "#ffffff",
                    border: `0.5px solid ${brand_button_primary_bg || "#e5e7eb"}`,
                    boxShadow:
                        "0px 3px 8px rgba(0, 0, 0, 0.12), 0px 3px 1px rgba(0, 0, 0, 0.04)",
                }}
            />

            {/* Tabs */}
            {tabs.map((tab, idx) => {
                const isActive = idx === activeIndex;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onChange && onChange(tab.id)}
                        className="relative z-10 flex-1 h-7 px-3 text-[0.75rem] font-medium flex items-center justify-center transition-colors"
                        style={{
                            color: isActive
                                ? brand_button_primary_bg || "#111827"
                                : "#4b5563",
                            opacity: isActive ? 1 : 0.7,
                        }}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};

export default TabsUi;
