/* ------------------------------------------------------------------ */
/*  Chart-option factory – now $ / % aware                            */
/* ------------------------------------------------------------------ */
const generateChartOption = (type) => {
    const palette = { color: chartColors };

    /* find mapping for current chart type */
    const currentMapping = chart_type_mappings.find(
        (m) => m.chart_type === type
    );
    const mapping = currentMapping?.mapping;
    let chartName = currentMapping?.chart_name || "";
    if (chartName) {
        chartName = chartName.replace(/_/g, " ");
        const byIdx = chartName.indexOf(" by ");
        if (byIdx !== -1) chartName = chartName.substring(0, byIdx);
    }

    /* ───────── helpers ───────── */
    function wrapLabel(v) {
        const s = String(v);
        if (s.length <= 15) return s;
        const cut = s.lastIndexOf(" ", 15) > 0 ? s.lastIndexOf(" ", 15) : 15;
        const first = s.slice(0, cut);
        const rest = s.slice(cut).trim();
        let second;
        if (rest.length <= 15) second = rest;
        else {
            let seg = rest.slice(0, 15);
            const br = seg.lastIndexOf(" ");
            if (br > 0) seg = seg.slice(0, br);
            second = seg + "…";
        }
        return `${first}\n${second}`;
    }

    /* =====================  MAIN SWITCH  ===================== */
    if (mapping) {


        /* ─────────────────────  VERTICAL COLUMN  ──────────────────── */
        if (type === "Vertical Column Chart") {
            const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } =
                mapping;

            const sorted = sortData(
                xValues.map((x, i) => ({ category: x, value: Number(yValues[i]) })),
                sortDirection
            );
            const cats = sorted.map((d) => d.category);
            const vals = sorted.map((d) => d.value);
            const rotate = shouldRotateLabels(cats);

            return {
                ...palette,
                tooltip: {
                    trigger: "axis",
                    axisPointer: { type: "shadow" },
                    formatter: (p) =>
                        `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${formatValue(
                            p[0].value,
                            valueFormat,
                            false
                        )}`,
                },
                grid: getStandardGridConfig(rotate, type),
                xAxis: {
                    type: "category",
                    name: xAxis,
                    nameLocation: "middle",
                    nameGap: rotate ? 85 : 45,
                    nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
                    data: cats,
                    axisLabel: {
                        interval: 0,
                        rotate: rotate ? 45 : 0,
                        margin: 16,
                        formatter: wrapLabel,
                        align: "right",
                    },
                },
                yAxis: {
                    type: "value",
                    name: yAxis,
                    nameLocation: "middle",
                    nameGap: 65,
                    nameTextStyle: { fontWeight: "bold", padding: [0, 0, 0, 20] },
                    axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
                },
                series: [
                    {
                        name: yAxis,
                        type: "bar",
                        data: vals,
                        label: {
                            show: true,
                            position: "top",
                            formatter: (p) => formatValue(p.value, valueFormat),
                        },
                        colorBy: "data",
                    },
                ],
            };
        }

        /* ──────────────────  VERTICAL GROUPED BAR  ────────────────── */
        if (type === "Vertical Grouped Bar Chart") {
            const { xAxis, series = [], mixedScales = false } = mapping;

            const categories = series.length ? series[0].data.map((d) => d.name) : [];
            const firstPairs = categories.map((cat) => ({
                category: cat,
                value:
                    series[0].data.find((d) => d.name === cat)?.value ??
                    series[0].data[0],
            }));
            const sortedCats = sortData(firstPairs, sortDirection).map(
                (p) => p.category
            );
            const rotate = shouldRotateLabels(sortedCats);

            const echartsSeries = series.map((s, idx) => ({
                name: s.name,
                type: "bar",
                yAxisIndex: mixedScales && idx > 0 ? 1 : 0,
                format: s.format,
                data: sortedCats.map(
                    (cat) => s.data.find((d) => d.name === cat)?.value ?? 0
                ),
                label: {
                    show: true,
                    position: "top",
                    formatter: (p) =>
                        formatValue(p.value, echartsSeries[p.seriesIndex]?.format),
                },
            }));

            return {
                ...palette,
                legend: { top: 20, left: "center" },
                tooltip: {
                    trigger: "axis",
                    axisPointer: { type: "shadow" },
                    formatter: (params) => {
                        const lines = params
                            .map(
                                (p) =>
                                    `${p.marker} ${p.seriesName}: ${formatValue(
                                        p.value,
                                        echartsSeries[p.seriesIndex]?.format,
                                        false
                                    )}`
                            )
                            .join("<br/>");
                        return `${params[0].name}<br/>${lines}`;
                    },
                },
                yAxis: [
                    {
                        type: "value",
                        name: series[0]?.name || "",
                        nameLocation: "middle",
                        nameGap: 65,
                        nameTextStyle: {
                            fontWeight: "bold",
                            padding: [0, 0, 0, 20],
                        },
                        axisLabel: {
                            formatter: (v) => formatValue(v, series[0]?.format),
                        },
                    },
                    ...(mixedScales
                        ? [
                            {
                                type: "value",
                                name: series[1]?.name || "",
                                nameLocation: "middle",
                                nameGap: 65,
                                nameTextStyle: {
                                    fontWeight: "bold",
                                    padding: [0, 15, 0, 0],
                                },
                                position: "right",
                                axisLabel: {
                                    formatter: (v) => formatValue(v, series[1]?.format),
                                },
                            },
                        ]
                        : []),
                ],
                xAxis: {
                    type: "category",
                    name: xAxis,
                    nameLocation: "middle",
                    nameGap: rotate ? 90 : 45,
                    nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
                    data: sortedCats,
                    axisLabel: {
                        interval: 0,
                        rotate: rotate ? 45 : 0,
                        margin: 20,
                        formatter: wrapLabel,
                        align: "right",
                    },
                    axisPointer: { type: "shadow" },
                },
                series: echartsSeries,
                grid: getStandardGridConfig(rotate, type),
            };
        }

        /* ─────────────────────  MULTI-AXIS BAR  ───────────────────── */
        if (type === "Multi Axis Bar Chart") {
            const {
                xAxis,
                yAxes = [],
                yAxisFormats = [],
                series = [],
                categories: catsFromMap,
            } = mapping;

            let categories = [];
            if (Array.isArray(catsFromMap) && catsFromMap.length) categories = catsFromMap;
            else if (series.length && typeof series[0].data[0] === "object")
                categories = series[0].data.map((d) => d.name);
            else if (results.length) categories = results.map((r) => String(r[xAxis]));
            else if (series[0]?.data) categories = series[0].data.map((_, i) => `${i + 1}`);

            if (!categories.length || series.length < 2)
                return autoOption(type, chartName);

            const getVal = (s, cat, idx) =>
                typeof s.data[0] === "object"
                    ? Number(s.data.find((d) => d.name === cat)?.value ?? 0)
                    : Number(s.data[idx] ?? 0);

            const sortedCats = sortData(
                categories.map((c, i) => ({
                    category: c,
                    value: getVal(series[0], c, i),
                })),
                sortDirection
            ).map((p) => p.category);

            const rotate = shouldRotateLabels(sortedCats);

            const echartsSeries = series.map((s, idx) => ({
                name: s.name || yAxes[idx] || `Series ${idx + 1}`,
                type: "bar",
                format: yAxisFormats[idx],
                yAxisIndex: idx,
                data: sortedCats.map((cat, i) => getVal(s, cat, i)),
                label: {
                    show: true,
                    position: "top",
                    formatter: (p) =>
                        formatValue(
                            p.value,
                            yAxisFormats[p.seriesIndex] ?? yAxisFormats[0]
                        ),
                },
            }));

            const axisColors = chartColors.slice(0, echartsSeries.length);
            const yAxesObj = echartsSeries.map((s, idx) => ({
                type: "value",
                name: s.name.length > 10 ? s.name.slice(0, 10) + "…" : s.name,
                nameLocation: "end",
                position: idx % 2 ? "right" : "left",
                offset: idx > 1 ? 60 * (idx - 1) : 0,
                alignTicks: true,
                nameTextStyle: {
                    fontWeight: "bold",
                    fontSize: 6,
                    color: axisColors[idx],
                    overflow: "truncate",
                    width: 60,
                },
                axisLine: { show: true, lineStyle: { color: axisColors[idx] } },
                axisLabel: {
                    color: axisColors[idx],
                    formatter: (v) => formatValue(v, yAxisFormats[idx]),
                },
            }));

            return {
                color: axisColors,
                legend: { data: echartsSeries.map((s) => s.name), top: 20, left: "center" },
                tooltip: {
                    trigger: "axis",
                    axisPointer: { type: "shadow" },
                    formatter: (params) => {
                        const lines = params
                            .map(
                                (p) =>
                                    `${p.marker} ${p.seriesName}: ${formatValue(
                                        p.value,
                                        yAxisFormats[p.seriesIndex],
                                        false
                                    )}`
                            )
                            .join("<br/>");
                        return `${params[0].axisValue}<br/>${lines}`;
                    },
                },
                grid: getStandardGridConfig(rotate, type),
                xAxis: {
                    type: "category",
                    data: sortedCats,
                    name: xAxis,
                    nameLocation: "middle",
                    nameGap: rotate ? 85 : 45,
                    nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
                    axisLabel: {
                        interval: 0,
                        rotate: rotate ? 45 : 0,
                        margin: 16,
                        formatter: wrapLabel,
                        align: "right",
                    },
                    axisPointer: { type: "shadow" },
                },
                yAxis: yAxesObj,
                series: echartsSeries,
            };
        }

        /* ─────────────────────  HORIZONTAL BAR  ───────────────────── */
        if (type === "Horizontal Bar Chart") {
            const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } =
                mapping;

            const sorted = sortData(
                yValues.map((y, i) => ({ category: y, value: Number(xValues[i]) })),
                sortDirection
            );
            const cats = sorted.map((d) => d.category);
            const vals = sorted.map((d) => d.value);
            const rotate = shouldRotateLabels(cats);

            return {
                ...palette,
                tooltip: {
                    trigger: "axis",
                    axisPointer: { type: "shadow" },
                    formatter: (p) =>
                        `${p[0].marker} ${yAxis}: ${p[0].name}<br/>${xAxis}: ${formatValue(
                            p[0].value,
                            valueFormat,
                            false
                        )}`,
                },
                grid: getStandardGridConfig(rotate, type),
                xAxis: {
                    type: "value",
                    name: xAxis,
                    nameLocation: "middle",
                    nameGap: 45,
                    nameTextStyle: { fontWeight: "bold", padding: [15, 0, 0, 0] },
                    axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
                },
                yAxis: {
                    type: "category",
                    name: yAxis,
                    nameLocation: "middle",
                    nameGap: rotate ? 80 : 65,
                    nameTextStyle: { fontWeight: "bold", padding: [0, 0, 50, 0] },
                    data: cats,
                    axisLabel: {
                        interval: 0,
                        rotate: rotate ? 45 : 0,
                        margin: 16,
                        lineHeight: 14,
                        align: "right",
                        formatter: wrapLabel,
                    },
                },
                series: [
                    {
                        name: xAxis,
                        type: "bar",
                        data: vals,
                        label: {
                            show: true,
                            position: "right",
                            formatter: (p) => formatValue(p.value, valueFormat),
                        },
                        colorBy: "data",
                    },
                ],
            };
        }


        /* ──────────────────  HORIZONTAL GROUPED BAR  ────────────────── */
        if (type === "Horizontal Grouped Bar Chart") {
            const { yAxis, series = [], mixedScales = false } = mapping;

            const categories = series.length ? series[0].data.map((d) => d.name) : [];
            const firstPairs = categories.map((cat) => ({
                category: cat,
                value:
                    series[0].data.find((d) => d.name === cat)?.value ??
                    series[0].data[0],
            }));
            const sortedCats = sortData(firstPairs, sortDirection).map(
                (p) => p.category
            );
            const rotate = shouldRotateLabels(sortedCats);

            const echartsSeries = series.map((s, idx) => ({
                name: s.name,
                type: "bar",
                xAxisIndex: mixedScales && idx > 0 ? 1 : 0,
                format: s.format, // from backend
                data: sortedCats.map(
                    (cat) => s.data.find((d) => d.name === cat)?.value ?? 0
                ),
                label: {
                    show: true,
                    position: "right",
                    formatter: (p) => formatValue(p.value, s.format),
                },
            }));

            return {
                ...palette,
                legend: { top: 20, left: "center" },
                tooltip: {
                    trigger: "axis",
                    axisPointer: { type: "shadow" },
                    formatter: (params) => {
                        const lines = params
                            .map(
                                (p) =>
                                    `${p.marker} ${p.seriesName}: ${formatValue(
                                        p.value,
                                        echartsSeries[p.seriesIndex].format,
                                        false
                                    )}`
                            )
                            .join("<br/>");
                        return `${params[0].name}<br/>${lines}`;
                    },
                },
                xAxis: [
                    {
                        type: "value",
                        name: series[0]?.name || "",
                        nameLocation: "middle",
                        nameGap: 45,
                        nameTextStyle: { fontWeight: "bold", padding: [15, 0, 0, 0] },
                        axisLabel: {
                            formatter: (v) => formatValue(v, series[0]?.format),
                        },
                    },
                    ...(mixedScales
                        ? [
                            {
                                type: "value",
                                name: series[1]?.name || "",
                                nameLocation: "middle",
                                nameGap: 45,
                                nameTextStyle: {
                                    fontWeight: "bold",
                                    padding: [15, 0, 0, 0],
                                },
                                position: "top",
                                axisLabel: {
                                    formatter: (v) => formatValue(v, series[1]?.format),
                                },
                            },
                        ]
                        : []),
                ],
                yAxis: {
                    type: "category",
                    name: yAxis,
                    nameLocation: "middle",
                    nameGap: rotate ? 80 : 65,
                    nameTextStyle: { fontWeight: "bold", padding: [0, 0, 50, 0] },
                    data: sortedCats,
                    axisLabel: {
                        interval: 0,
                        rotate: rotate ? 45 : 0,
                        margin: 16,
                        formatter: wrapLabel,
                    },
                },
                series: echartsSeries,
                grid: getStandardGridConfig(rotate, type),
            };
        }



        /* ───────────────────────  MIXED (BAR+LINE)  ───────────────────── */
        if (type === "Mixed Chart") {
            const {
                xAxis = [],
                barData = [],
                lineData = [],
                barFormat,
                lineFormat,
            } = mapping;

            const base = barData[0] || lineData[0] || { data: [] };
            const sortedCats = sortData(
                xAxis.map((c, i) => ({ category: c, value: Number(base.data[i]) || 0 })),
                sortDirection
            ).map((p) => p.category);

            const remap = (series) =>
                series.map((s) => ({
                    ...s,
                    data: sortedCats.map((c) => s.data[xAxis.indexOf(c)]),
                }));

            const barSeries = remap(barData).map((s) => ({
                ...s,
                type: "bar",
                label: {
                    show: true,
                    position: "top",
                    formatter: (p) => formatValue(p.value, barFormat),
                },
            }));
            const lineSeries = remap(lineData).map((s) => ({
                ...s,
                type: "line",
                yAxisIndex: 1,
            }));

            const rotate = shouldRotateLabels(sortedCats);

            return {
                ...palette,
                tooltip: { trigger: "axis", axisPointer: { type: "cross" } },
                legend: { data: [...barSeries, ...lineSeries].map((s) => s.name), top: 20, left: "center" },
                xAxis: [
                    {
                        type: "category",
                        data: sortedCats,
                        axisPointer: { type: "shadow" },
                        nameLocation: "middle",
                        nameGap: rotate ? 85 : 45,
                        axisLabel: {
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            formatter: wrapLabel,
                            align: "right",
                        },
                    },
                ],
                yAxis: [
                    {
                        type: "value",
                        name: barSeries[0]?.name || "",
                        axisLabel: { formatter: (v) => formatValue(v, barFormat) },
                    },
                    {
                        type: "value",
                        name: lineSeries[0]?.name || "",
                        position: "right",
                        axisLabel: { formatter: (v) => formatValue(v, lineFormat) },
                    },
                ],
                series: [...barSeries, ...lineSeries],
                grid: getStandardGridConfig(rotate, type),
            };
        }

        /* ───────────────────────  BASIC LINE  ─────────────────────── */
        if (type === "Basic Line Chart") {
            const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } =
                mapping;

            const seq = Array.isArray(yValues[0])
                ? xValues.map((_, i) =>
                    yValues.reduce((s, arr) => s + (Number(arr[i]) || 0), 0)
                )
                : yValues.map((v) => Number(v));

            const sorted = sortData(
                xValues.map((x, i) => ({ category: x, value: seq[i] })),
                sortDirection
            );
            const cats = sorted.map((d) => d.category);
            const vals = sorted.map((d) => d.value);
            const rotate = shouldRotateLabels(cats);

            return {
                ...palette,
                legend: { top: 20, left: "center" },
                tooltip: {
                    trigger: "axis",
                    formatter: (p) =>
                        `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${formatValue(
                            p[0].value,
                            valueFormat,
                            false
                        )}`,
                },
                grid: getStandardGridConfig(rotate, type),
                xAxis: {
                    type: "category",
                    data: cats,
                    name: xAxis,
                    nameLocation: "middle",
                    nameGap: rotate ? 85 : 45,
                    nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
                    axisLabel: {
                        interval: 0,
                        rotate: rotate ? 45 : 0,
                        margin: 16,
                        formatter: wrapLabel,
                        align: "right",
                    },
                },
                yAxis: {
                    type: "value",
                    name: yAxis,
                    nameLocation: "middle",
                    nameGap: 65,
                    nameTextStyle: { fontWeight: "bold", padding: [0, 0, 0, 20] },
                    axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
                },
                series: [
                    {
                        name: yAxis,
                        type: "line",
                        data: vals,
                        smooth: true,
                    },
                ],
            };
        }

        /* ────────────────────────  PIE  ───────────────────────── */
        if (type === "Pie Chart") {
            const valueFormat = mapping.valueFormat;
            const pieData = mapping.data.map((d) => ({
                name: d.name,
                value: Number(d.value),
            }));
            const sorted = sortData(pieData, sortDirection);

            return {
                ...palette,
                tooltip: {
                    trigger: "item",
                    formatter: (p) =>
                        `${p.marker} ${p.name}: ${formatValue(
                            p.value,
                            valueFormat,
                            false
                        )}`,
                },
                legend: {
                    orient: "vertical",
                    left: "left",
                    top: 50,
                    type: sorted.length > 10 ? "scroll" : "plain",
                    formatter: (n) => (n.length > 15 ? n.slice(0, 15) + "…" : n),
                },
                grid: getStandardGridConfig(false, type),
                series: [
                    {
                        type: "pie",
                        radius: "50%",
                        center: ["60%", "55%"],
                        data: sorted,
                        label: {
                            formatter: (p) =>
                                `${p.name}: ${formatValue(p.value, valueFormat)}`,
                        },
                    },
                ],
                colorBy: "data",
            };
        }



        /* ───────────────────────────  HEAT MAP  ─────────────────────────── */
        if (type === "Heat Map") {
            const { xAxis, yAxis, xValues = [], yValues = [], valueMatrix = [], valueFormat } =
                mapping;

            const heatData = [];
            yValues.forEach((_, yi) =>
                xValues.forEach((_, xi) =>
                    heatData.push([xi, yi, valueMatrix?.[yi]?.[xi] ?? null])
                )
            );
            const nums = heatData.map((d) => d[2]).filter((v) => v != null);
            const minVal = nums.length ? Math.min(...nums) : 0;
            const maxVal = nums.length ? Math.max(...nums) : 1;
            const colors =
                minVal < 0 && maxVal > 0
                    ? [chartColors[3], "#ffffff", chartColors[1]]
                    : chartColors.slice(0, 5);

            return {
                ...palette,
                tooltip: {
                    position: "top",
                    formatter: ({ data }) => {
                        const [xi, yi, v] = data;
                        return `
${yValues[yi]}<br/>
${xAxis}: ${xValues[xi]}<br/>
${v == null ? "—" : formatValue(v, valueFormat, false)}`;
                    },
                },
                grid: { top: "14%", left: 70, right: 50, bottom: 70 },
                xAxis: {
                    type: "category",
                    data: xValues,
                    name: xAxis,
                    splitArea: { show: true },
                },
                yAxis: {
                    type: "category",
                    data: yValues,
                    name: yAxis,
                    splitArea: { show: true },
                },
                visualMap: {
                    min: minVal,
                    max: maxVal,
                    calculable: true,
                    orient: "horizontal",
                    left: "center",
                    bottom: 5,
                    inRange: { color: colors },
                },
                series: [
                    {
                        type: "heatmap",
                        data: heatData,
                        label: {
                            show: true,
                            formatter: (p) =>
                                p.value[2] == null
                                    ? ""
                                    : formatValue(p.value[2], valueFormat),
                        },
                    },
                ],
            };
        }


        /* ─────────────────────────  BUBBLE  ───────────────────────── */
        if (type === "Bubble Chart") {
            const { xAxis, yAxis, series = [], valueFormat } = mapping;

            const allSizes = series.flatMap((s) => s.data.map((d) => +d[2] || 1));
            const maxSize = Math.max(...allSizes);
            const divisor = maxSize > 1 ? Math.sqrt(maxSize) / 60 : 1;
            const symbolSize = (d) =>
                maxSize > 1 ? Math.sqrt(d[2] || 1) / divisor : 10;

            return {
                backgroundColor: "white",
                ...palette,
                legend: { right: "10%", top: "5%", data: series.map((s) => s.name) },
                grid: getStandardGridConfig(false, "Bubble Chart"),
                tooltip: {
                    formatter: (p) =>
                        `${xAxis}: ${p.value[0]}<br/>${yAxis}: ${formatValue(
                            p.value[1],
                            valueFormat,
                            false
                        )}<br/>Size: ${abbreviateRaw(p.value[2])}`,
                },
                xAxis: {
                    name: xAxis,
                    nameLocation: "middle",
                    nameGap: 45,
                    nameTextStyle: { fontWeight: "bold", padding: [15, 0, 0, 0] },
                    splitLine: { lineStyle: { type: "dashed" } },
                    scale: true,
                },
                yAxis: {
                    name: yAxis,
                    nameLocation: "middle",
                    nameGap: 65,
                    nameTextStyle: { fontWeight: "bold", padding: [0, 0, 0, 20] },
                    splitLine: { lineStyle: { type: "dashed" } },
                    scale: true,
                },
                series: series.map((s) => ({
                    name: s.name,
                    type: "scatter",
                    data: s.data,
                    symbolSize,
                    emphasis: {
                        focus: "series",
                        label: {
                            show: true,
                            formatter: (p) => p.data[3] || "",
                            position: "top",
                        },
                    },
                })),
            };
        }

        /* ─────────────────────────  RADAR  ───────────────────────── */
        if (type === "Radar Chart") {
            let { indicator, series = [], categories } = mapping;

            if (!indicator && categories?.length) {
                indicator = categories.map((cat, i) => ({
                    name: cat,
                    max: Math.max(...series.map((s) => (s.values ?? [])[i] || 0)) * 1.1,
                }));
                series = series.map((s) => ({
                    ...s,
                    value: s.values,
                    values: undefined,
                }));
            }

            return {
                ...palette,
                legend: { data: series.map((s) => s.name), top: 20, left: "center" },
                tooltip: {
                    trigger: "item",
                    formatter(params) {
                        const lines = indicator.map(
                            (ind, i) => `${ind.name}: ${formatValue(params.value[i])}`
                        );
                        return `<b>${params.seriesName}</b><br/>${lines.join("<br/>")}`;
                    },
                },
                radar: { indicator, center: ["50%", "60%"], radius: "60%" },
                series: [
                    {
                        name: chartName,
                        type: "radar",
                        data: series.map((s) => ({
                            value: s.value,
                            name: s.name,
                        })),
                    },
                ],
            };
        }

        /* ─────────────────────────  GAUGE  ───────────────────────── */
        if (type === "Gauge Chart") {
            const { actual = 0, target = 100 } = mapping;
            const pct = target ? Math.min((actual / target) * 100, 999) : 0;

            return {
                ...palette,
                grid: getStandardGridConfig(false, type),
                series: [
                    {
                        type: "gauge",
                        startAngle: 0,
                        endAngle: 360,
                        pointer: { show: false },
                        progress: { show: true, roundCap: true, width: 20 },
                        axisLine: { lineStyle: { width: 20 } },
                        splitLine: { show: false },
                        axisTick: { show: false },
                        axisLabel: { show: false },
                        data: [{ value: pct, name: "Progress" }],
                        detail: {
                            valueAnimation: true,
                            formatter: `${pct.toFixed(0)}%`,
                            fontSize: 20,
                        },
                        center: ["50%", "55%"],
                    },
                ],
            };
        }
    }

    /* ───────── fallback – legacy auto-detect ───────── */
    return autoOption(type, chartName);
};