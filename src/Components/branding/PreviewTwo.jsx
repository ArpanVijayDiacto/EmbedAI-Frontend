



// PreviewTwo.jsx
import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";

/* brand tokens (fallback) */
import {
    brand_button_primary_bg,
    brand_button_bg_hover_one,
    brand_button_bg_hover_two,
    brand_button_text_hover_one,
} from "../branding/Branding.jsx";

const PreviewTwo = ({ themeVars, chartPalette }) => {
    const resolvedVars =
        themeVars ||
        ({
            "--brand-button-primary-bg": brand_button_primary_bg,
            "--brand-button-bg-hover-one": brand_button_bg_hover_one,
            "--brand-button-bg-hover-two": brand_button_bg_hover_two,
            "--brand-button-text-hover-one": brand_button_text_hover_one,
        });

    const palette = useMemo(() => {
        if (Array.isArray(chartPalette) && chartPalette.length > 0) return chartPalette;
        // fallback palette (safe)
        return [
            brand_button_primary_bg,
            brand_button_bg_hover_two,
            brand_button_bg_hover_one,
        ];
    }, [chartPalette]);

    // ─────────────────────────────────────────────
    // ECharts options (NOW USING palette)
    // ─────────────────────────────────────────────

    const barOption = useMemo(() => {
        return {
            color: palette,
            xAxis: {
                type: "category",
                data: ["Acme Corp", "TechVision", "GlobalTrade", "Innovate Ltd", "NextGen Inc"],
            },
            yAxis: {
                type: "value",
                axisLabel: { formatter: "{value}M" },
            },
            series: [
                {
                    data: [4.5, 3.2, 4.1, 2.8, 3.6],
                    type: "bar",
                    itemStyle: {
                        color: palette[0],
                        borderRadius: [6, 6, 0, 0],
                    },
                    label: {
                        show: true,
                        position: "top",
                        formatter: "{c}M",
                    },
                },
            ],
            grid: { left: 40, right: 20, top: 30, bottom: 60 },
            tooltip: { trigger: "axis" },
        };
    }, [palette]);

    const pieOption = useMemo(() => {
        return {
            color: palette,
            tooltip: { trigger: "item" },
            legend: { orient: "horizontal", left: "center" },
            series: [
                {
                    name: "Access From",
                    type: "pie",
                    radius: "50%",
                    data: [
                        { value: 1048, name: "Search Engine" },
                        { value: 735, name: "Direct" },
                        { value: 580, name: "Email" },
                        { value: 484, name: "Union Ads" },
                        { value: 300, name: "Video Ads" },
                    ],
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowOffsetX: 0,
                            shadowColor: "rgba(0, 0, 0, 0.5)",
                        },
                    },
                },
            ],
        };
    }, [palette]);

    const mixedOption = useMemo(() => {
        return {
            color: palette,
            tooltip: {
                trigger: "axis",
                axisPointer: {
                    type: "cross",
                    crossStyle: { color: "#999" },
                },
            },
            legend: {
                data: ["Revenue", "Orders", "Satisfaction Score"],
            },
            xAxis: [
                {
                    type: "category",
                    data: ["Customer A", "Customer B", "Customer C", "Customer D", "Customer E"],
                    axisPointer: { type: "shadow" },
                },
            ],
            yAxis: [
                {
                    type: "value",
                    name: "Amount",
                    min: 0,
                    max: 200,
                    interval: 40,
                    axisLabel: { formatter: "${value}k" },
                },
                {
                    type: "value",
                    name: "Satisfaction",
                    min: 0,
                    max: 10,
                    interval: 2,
                    axisLabel: { formatter: "{value}/10" },
                },
            ],
            series: [
                {
                    name: "Revenue",
                    type: "bar",
                    tooltip: {
                        valueFormatter: function (value) {
                            return "$" + value + "k";
                        },
                    },
                    data: [135, 162, 95, 148, 175],
                },
                {
                    name: "Orders",
                    type: "bar",
                    tooltip: {
                        valueFormatter: function (value) {
                            return value + " orders";
                        },
                    },
                    data: [76, 89, 58, 82, 95],
                },
                {
                    name: "Satisfaction Score",
                    type: "line",
                    yAxisIndex: 1,
                    smooth: true,
                    tooltip: {
                        valueFormatter: function (value) {
                            return value + "/10";
                        },
                    },
                    data: [8.5, 9.2, 7.8, 8.9, 9.5],
                },
            ],
            grid: { left: 50, right: 25, top: 60, bottom: 35 },
        };
    }, [palette]);

    // Reusable card wrapper
    const ChartCard = ({ title, subtitle, children }) => (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-sm 2xl:text-base font-semibold text-gray-900 truncate">
                            {title}
                        </p>
                        {subtitle ? (
                            <p className="text-xs 2xl:text-sm text-gray-500 mt-0.5 truncate">
                                {subtitle}
                            </p>
                        ) : null}
                    </div>
                </div>
            </div>
            <div className="p-4">{children}</div>
        </div>
    );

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

            {/* Content */}
            <div className="flex-1 overflow-auto bg-slate-50">
                <div className="p-4 sm:p-6 2xl:p-8 space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <ChartCard title="Bar Chart">
                            <div className="h-[280px] sm:h-[320px] 2xl:h-[380px] w-full">
                                <ReactECharts option={barOption} style={{ height: "100%", width: "100%" }} notMerge lazyUpdate />
                            </div>
                        </ChartCard>

                        <ChartCard title="Pie Chart">
                            <div className="h-[280px] sm:h-[320px] 2xl:h-[380px] w-full">
                                <ReactECharts option={pieOption} style={{ height: "100%", width: "100%" }} notMerge lazyUpdate />
                            </div>
                        </ChartCard>
                    </div>

                    <ChartCard title="Mixed Line + Bar Chart">
                        <div className="h-[340px] sm:h-[380px] 2xl:h-[460px] w-full">
                            <ReactECharts option={mixedOption} style={{ height: "100%", width: "100%" }} notMerge lazyUpdate />
                        </div>
                    </ChartCard>
                </div>
            </div>
        </div>
    );
};

export default PreviewTwo;
