import React, { useState, useRef, useEffect } from 'react';
import User from '../../assets/man.png';
import Robot from '../../assets/robot.png';
import ReactEcharts from 'echarts-for-react';
import AceEditor from 'react-ace';
import 'ace-builds/src-noconflict/mode-sql';
import 'ace-builds/src-noconflict/theme-monokai';
import { SaveOutlined } from '@mui/icons-material';
import { alpha, styled } from '@mui/material/styles';
import { DataGrid, gridClasses, GridToolbar } from '@mui/x-data-grid';
import { Tooltip } from '@mui/material';
import 'ace-builds/src-noconflict/mode-sql';
import 'ace-builds/src-noconflict/theme-monokai';
import * as XLSX from 'xlsx';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import PropTypes from 'prop-types';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
    IconBookmark,
    IconBookmarkOff,
    IconCheck,
    IconArrowsDiagonal,
    IconArrowsDiagonalMinimize2,
    IconDownload,
    IconChevronDown,
    IconChevronRight,
    IconChevronLeft,
    IconEdit,
    IconPlayerPlayFilled,
    IconX,
    IconShare,
} from '@tabler/icons-react';

// ------------------------------------------
// Styled DataGrid with striped rows
// ------------------------------------------
const ODD_OPACITY = 0.2;
const StripedDataGrid = styled(DataGrid)(({ theme }) => ({
    [`& .${gridClasses.row}.even`]: {
        backgroundColor: theme.palette.grey[100],
        '&:hover': {
            backgroundColor: theme.palette.grey[200],
            '@media (hover: none)': {
                backgroundColor: theme.palette.grey[100],
            },
        },
        '&.Mui-selected': {
            backgroundColor: alpha(
                theme.palette.primary.main,
                ODD_OPACITY + theme.palette.action.selectedOpacity
            ),
            '&:hover': {
                backgroundColor: theme.palette.grey[200],
                '@media (hover: none)': {
                    backgroundColor: alpha(
                        theme.palette.primary.main,
                        ODD_OPACITY + theme.palette.action.selectedOpacity
                    ),
                },
            },
        },
    },
    '& .MuiDataGrid-columnHeader': {
        backgroundColor: '#ffffff',
        color: '#000000',
        fontWeight: 'bold',
    },
    '& .MuiDataGrid-footerContainer': {
        backgroundColor: '#ffffff',
        color: '#000000',
    },
    '& .MuiDataGrid-root': {
        borderRadius: '0px',
    },
}));

// ------------------------------------------
// Main Visualization Component
// ------------------------------------------
export default function VisualizationComponent({
    messages,
    isLoading,
    onRunEditedQuery,
    selectedPlatform,
    selectedAsset,
}) {
    // If no messages & not loading, render nothing
    if (!messages.length && !isLoading) {
        return null;
    }

    return (
        <div className="flex-1 overflow-y-auto px-4 py-2">
            {/* Loop over messages */}
            {messages.map((msg, index) => {
                const isUser = msg.type === 'user';
                const isAI = msg.type === 'ai';

                return (
                    <div key={msg.id || index} className="mb-6">
                        {/* USER MESSAGE */}
                        {isUser && (
                            <div className="flex justify-end">
                                <div className="flex items-start max-w-xl">
                                    <div className="bg-gradient-app text-white rounded-t-lg rounded-bl-lg p-3 shadow-sm">
                                        <p className="text-sm">{msg.text}</p>
                                    </div>
                                    <div className="ml-2 w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                                        <img
                                            className="object-cover rounded-full h-8 w-8 cursor-pointer"
                                            src={User}
                                            alt="avatar"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* AI MESSAGE */}
                        {isAI && (
                            <div className="flex justify-start mb-4">
                                <div className="flex items-start w-full space-x-2">
                                    <div className="flex-shrink-0 rounded-full p-2 bg-gradient-app">
                                        <img
                                            className="object-cover rounded-full h-6 w-6 cursor-pointer"
                                            src={Robot}
                                            alt="avatar"
                                        />
                                    </div>

                                    {/* Error or large dataset */}
                                    {msg.error || (msg.text && msg.text.includes('dataset is too large')) ? (
                                        <div className="p-4 rounded-lg shadow text-xs 2xl:text-md bg-white text-gray-700 border border-gray-200">
                                            <p className="text-red-600">
                                                {msg.error ||
                                                    'The dataset is too large to process. Please refine your query or apply filters to reduce the result size.'}
                                            </p>
                                        </div>
                                    ) : (
                                        // Otherwise, render AIResponseCard
                                        <AIResponseCard
                                            text={msg.text}
                                            query={msg.query}
                                            results={msg.results}
                                            chartTypes={msg.chartTypes}
                                            onRunEditedQuery={onRunEditedQuery}
                                            selectedPlatform={selectedPlatform}
                                            selectedAsset={selectedAsset}
                                        />
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}

            {/* AI is thinking */}
            {isLoading && (
                <div className="flex items-start max-w-4xl">
                    <div className="flex justify-start mb-4">
                        <div className="flex items-start w-full space-x-2">
                            <div className="flex-shrink-0 rounded-full p-2 bg-gradient-app">
                                <img
                                    className="object-cover rounded-full h-6 w-6 cursor-pointer"
                                    src={Robot}
                                    alt="avatar"
                                />
                            </div>
                            <div className="p-4 rounded-lg shadow text-xs 2xl:text-md bg-white text-gray-700 border border-gray-200">
                                <div className="flex items-center">
                                    <span className="mr-2">AI is thinking</span>
                                    <div className="typing-indicator flex space-x-1">
                                        <div className="typing-dot bg-gray-500 rounded-full"></div>
                                        <div className="typing-dot bg-gray-500 rounded-full"></div>
                                        <div className="typing-dot bg-gray-500 rounded-full"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ------------------------------------------
// AIResponseCard
// ------------------------------------------
const AIResponseCard = ({
    text,
    query,
    results,
    chartTypes = [],
    onRunEditedQuery,
    selectedPlatform,
    selectedAsset,
}) => {
    // Table or Chart
    const [isTableActive, setIsTableActive] = useState(true);

    // Default chart type
    const [chartType, setChartType] = useState(
        chartTypes && chartTypes.length > 0 ? chartTypes[0] : 'Bar Chart'
    );

    // Explanation text => bulletPoints
    let bulletPoints = [];
    if (Array.isArray(text)) {
        bulletPoints = text.map((line) => String(line).trim()).filter((line) => line.length > 0);
    } else if (typeof text === 'string') {
        bulletPoints = text
            .split('\n')
            .map((line) => line.trim())
            .filter((line) => line.length > 0)
            .map((point) => (point.startsWith('- ') ? point.substring(2) : point));
    }

    // Table columns & rows
    const columns =
        results && results.length > 0
            ? Object.keys(results[0]).map((key) => ({
                field: key,
                headerName: key.replace(/_/g, ' '),
                flex: 1,
                minWidth: 150,
            }))
            : [];

    const rows =
        results && results.length > 0
            ? results.map((row, idx) => ({
                id: idx,
                ...row,
            }))
            : [];

    // Query Editing
    const [isOpen, setIsOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedQuery, setEditedQuery] = useState(query);

    // Fullscreen
    const [isFullScreen, setIsFullScreen] = useState(false);
    const fullScreenRef = useRef(null);

    // Dropdowns
    const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
    const [isViewDropdownOpen, setIsViewDropdownOpen] = useState(false);
    const exportDropdownRef = useRef(null);
    const viewDropdownRef = useRef(null);

    // ECharts disposal & forced re-render
    const chartRef = useRef(null);
    const [chartKey, setChartKey] = useState(0);

    // Dispose old chart when chartType or results changes
    useEffect(() => {
        if (chartRef.current) {
            try {
                chartRef.current.getEchartsInstance().dispose();
            } catch (err) {
                console.warn('Error disposing chart instance', err);
            }
        }
        setChartKey((prev) => prev + 1);
    }, [chartType, results]);

    // Outside click => Export
    useEffect(() => {
        const handleClickOutsideExport = (event) => {
            if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
                setIsExportDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutsideExport);
        return () => {
            document.removeEventListener('mousedown', handleClickOutsideExport);
        };
    }, []);

    // Outside click => View
    useEffect(() => {
        const handleClickOutsideView = (event) => {
            if (viewDropdownRef.current && !viewDropdownRef.current.contains(event.target)) {
                setIsViewDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutsideView);
        return () => {
            document.removeEventListener('mousedown', handleClickOutsideView);
        };
    }, []);

    // Fullscreen Toggle
    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            fullScreenRef.current
                .requestFullscreen()
                .then(() => setIsFullScreen(true))
                .catch((err) => console.error(err));
        } else {
            document
                .exitFullscreen()
                .then(() => setIsFullScreen(false))
                .catch((err) => console.error(err));
        }
    };

    // Query panel toggles
    const toggleOpen = () => setIsOpen(!isOpen);
    const handleEdit = () => setIsEditing(true);
    const handleCancel = () => {
        setEditedQuery(query);
        setIsEditing(false);
    };
    const handleRun = () => {
        if (editedQuery.trim()) {
            onRunEditedQuery(editedQuery);
            setIsEditing(false);
        }
    };

    // Switch from table => selected chart
    const handleChartTypeChange = (type) => {
        setChartType(type);
        setIsTableActive(false);
        setIsViewDropdownOpen(false);
    };

    // Export to CSV/Excel
    const handleExport = (format) => {
        if (!results || !results.length) return;
        if (format === 'csv') {
            const worksheet = XLSX.utils.json_to_sheet(results);
            const csv = XLSX.utils.sheet_to_csv(worksheet);
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'export.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else if (format === 'excel') {
            const worksheet = XLSX.utils.json_to_sheet(results);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
            XLSX.writeFile(workbook, 'export.xlsx');
        }
    };

    // ---------------- CHART CONFIG
    const generateChartOption = (type, data) => {
        if (!data || !data.length) {
            return { title: { text: 'No data to display', left: 'center', top: 'middle' } };
        }
        const keys = Object.keys(data[0]);
        if (keys.length < 2) {
            return { title: { text: 'Not enough columns', left: 'center', top: 'middle' } };
        }

        // If exactly 2 columns => single-series 
        // If >=3 columns => interpret 1st as X, 2nd as "group" dimension, 3rd as numeric 
        if (keys.length === 2) {
            // Single-series approach
            const xKey = keys[0];
            const numericKey = keys[1];

            const categories = data.map((item) => String(item[xKey]));
            const values = data.map((item) => Number(item[numericKey]) || 0);

            if (type === 'Bar Chart') {
                return {
                    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                    xAxis: { type: 'category', data: categories },
                    yAxis: { type: 'value' },
                    series: [
                        {
                            name: numericKey,
                            type: 'bar',
                            data: values,
                        },
                    ],
                };
            } else if (type === 'Line Chart') {
                return {
                    tooltip: { trigger: 'axis' },
                    xAxis: { type: 'category', data: categories },
                    yAxis: { type: 'value' },
                    series: [
                        {
                            name: numericKey,
                            type: 'line',
                            data: values,
                            smooth: true,
                        },
                    ],
                };
            }
            // Heatmap requires 3 columns
            return {
                title: { text: `${type} requires more columns`, left: 'center', top: 'middle' },
            };
        }

        // If at least 3 columns => 
        //   1st column => x-axis
        //   2nd column => group dimension
        //   3rd column => numeric value
        const xKey = keys[0];
        const groupKey = keys[1];
        const valKey = keys[2];

        const xValues = [...new Set(data.map((d) => d[xKey]))];
        const groupValues = [...new Set(data.map((d) => d[groupKey]))];

        // HEATMAP
        if (type === 'Heatmap') {
            const heatmapData = data.map((d) => [
                xValues.indexOf(d[xKey]),
                groupValues.indexOf(d[groupKey]),
                Number(d[valKey]) || 0,
            ]);
            const numericVals = data.map((d) => Number(d[valKey])).filter((v) => !isNaN(v));
            if (!numericVals.length) {
                return { title: { text: 'No numeric values for heatmap', left: 'center', top: 'middle' } };
            }
            const minVal = Math.min(...numericVals);
            const maxVal = Math.max(...numericVals);

            return {
                tooltip: { position: 'top' },
                animation: false,
                grid: { height: 'auto', top: '10%' },
                xAxis: {
                    type: 'category',
                    data: xValues,
                    splitArea: { show: true },
                },
                yAxis: {
                    type: 'category',
                    data: groupValues,
                    splitArea: { show: true },
                },
                visualMap: {
                    min: minVal,
                    max: maxVal,
                    calculable: true,
                    orient: 'horizontal',
                    left: 'center',
                    bottom: '0%',
                },
                series: [
                    {
                        name: valKey,
                        type: 'heatmap',
                        data: heatmapData,
                        label: { show: true },
                        emphasis: {
                            itemStyle: {
                                shadowBlur: 10,
                                shadowColor: 'rgba(0, 0, 0, 0.5)',
                            },
                        },
                    },
                ],
            };
        }

        // BAR / LINE with grouping 
        function findValue(xVal, grpVal) {
            const row = data.find((d) => d[xKey] === xVal && d[groupKey] === grpVal);
            if (!row) return 0;
            return Number(row[valKey]) || 0;
        }

        const seriesArray = groupValues.map((grpVal) => ({
            name: grpVal,
            type: type === 'Bar Chart' ? 'bar' : 'line',
            data: xValues.map((xVal) => findValue(xVal, grpVal)),
            smooth: type === 'Line Chart',
        }));

        // Shared config
        return {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { data: groupValues },
            xAxis: {
                type: 'category',
                data: xValues,
                axisLabel: { rotate: 45, interval: 0 },
            },
            yAxis: { type: 'value' },
            series: seriesArray,
        };
    };

    // ---------------- RENDER VISUALIZATION
    const renderVisualization = () => {
        if (isTableActive) {
            // TABLE
            return (
                <div style={{ width: '100%', height: '100%' }} className="rounded-lg overflow-hidden">
                    <StripedDataGrid
                        rows={rows}
                        columns={columns}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 10 } },
                        }}
                        pageSizeOptions={[5, 10, 25, 50]}
                        autoHeight={true}
                        disableSelectionOnClick
                        disableRowSelectionOnClick
                        rowHeight={40}
                        columnHeaderHeight={48}
                        components={{ Toolbar: GridToolbar }}
                        componentsProps={{
                            toolbar: {
                                showQuickFilter: true,
                                quickFilterProps: { debounceMs: 500 },
                            },
                        }}
                        getRowClassName={(params) =>
                            params.indexRelativeToCurrentPage % 2 === 0 ? 'even' : 'odd'
                        }
                        sx={{
                            '& .MuiDataGrid-cell:focus': { outline: 'none' },
                        }}
                    />
                </div>
            );
        } else {
            // CHART
            const chartOption = generateChartOption(chartType, results);
            return (
                <div className="bg-white p-4 rounded-lg shadow-sm">
                    <ReactEcharts
                        key={chartKey}
                        ref={chartRef}
                        option={chartOption}
                        notMerge={true}
                        lazyUpdate={false}
                        style={{ height: '500px', width: '100%' }}
                        opts={{ renderer: 'canvas' }}
                    />
                </div>
            );
        }
    };

    // ---------------- RETURN
    return (
        <div className="flex items-start max-w-4xl 2xl:max-w-5xl">
            <div ref={fullScreenRef} className="bg-gray-50 rounded-lg p-4 shadow-sm w-full relative">
                {/* Header with Export, Fullscreen, Table/Chart */}
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-medium text-gray-800">Results</h3>
                    <div className="flex items-center space-x-2">
                        {/* Export Dropdown */}
                        <div className="relative" ref={exportDropdownRef}>
                            <Tooltip title="Export Data">
                                <button
                                    onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                                    className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition rounded-md border border-gray-300 flex items-center"
                                >
                                    <IconDownload className="h-5 w-5" />
                                    <IconChevronDown className="h-4 w-4 ml-1" />
                                </button>
                            </Tooltip>
                            {isExportDropdownOpen && (
                                <div className="absolute right-0 mt-1 w-40 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                                    <ul className="py-1">
                                        <li>
                                            <button
                                                onClick={() => {
                                                    handleExport('csv');
                                                    setIsExportDropdownOpen(false);
                                                }}
                                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                            >
                                                Export as CSV
                                            </button>
                                        </li>
                                        <li>
                                            <button
                                                onClick={() => {
                                                    handleExport('excel');
                                                    setIsExportDropdownOpen(false);
                                                }}
                                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                            >
                                                Export as Excel
                                            </button>
                                        </li>
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Save Query (placeholder) */}
                        <Tooltip title="Save Query">
                            <button className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition rounded-md border border-gray-300">
                                <IconBookmark className="h-5 w-5" />
                            </button>
                        </Tooltip>

                        {/* Fullscreen Toggle */}
                        <Tooltip title={isFullScreen ? 'Exit Fullscreen' : 'Fullscreen'}>
                            <button
                                onClick={toggleFullScreen}
                                className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition rounded-md border border-gray-300"
                            >
                                {isFullScreen ? (
                                    <IconArrowsDiagonalMinimize2 className="h-5 w-5" />
                                ) : (
                                    <IconArrowsDiagonal className="h-5 w-5" />
                                )}
                            </button>
                        </Tooltip>

                        {/* Show TABLE button */}
                        <Tooltip title="Show Table">
                            <button
                                onClick={() => setIsTableActive(true)}
                                className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-white bg-gradient-app btn-with-hover-effect shadow-sm"
                            >
                                Table
                            </button>
                        </Tooltip>

                        {/* CHART Type dropdown */}
                        <div className="relative inline-block" ref={viewDropdownRef}>
                            <button
                                onClick={() => setIsViewDropdownOpen(!isViewDropdownOpen)}
                                className="dropdown-gradient-wrapper focus:outline-none"
                                type="button"
                                aria-haspopup="listbox"
                                aria-expanded={isViewDropdownOpen}
                            >
                                <div className="dropdown-gradient-inner flex items-center px-3 py-2 select-none text-sm">
                                    Chart Type
                                    <IconChevronDown className="h-4 w-4 ml-1" />
                                </div>
                            </button>
                            {isViewDropdownOpen && (
                                <div className="absolute right-0 mt-1 w-40 z-10 dropdown-menu-gradient shadow-lg text-sm">
                                    <div className="dropdown-menu-inner">
                                        <ul className="py-1" role="listbox" aria-label="Chart Types">
                                            {chartTypes.map((type, idx) => (
                                                <li key={idx}>
                                                    <button
                                                        onClick={() => handleChartTypeChange(type)}
                                                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                                    >
                                                        {type}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Visualization */}
                <div className="bg-white shadow-sm border border-gray-200 mb-4">
                    {renderVisualization()}
                </div>

                {/* Explanation */}
                <div className="mb-4">
                    <h4 className="font-semibold text-gray-700 mb-2 border-b border-gray-200 pb-1">
                        Explanation
                    </h4>
                    <ul className="list-none pl-1 space-y-2 text-sm text-gray-700">
                        {bulletPoints.map((point, idx) => (
                            <li key={idx} className="flex items-start">
                                <span className="inline-flex items-center justify-center bg-blue-100 text-blue-700 rounded-full h-5 w-5 text-xs mr-2 mt-0.5 flex-shrink-0">
                                    {idx + 1}
                                </span>
                                <span className="leading-relaxed">{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Collapsible SQL Query Section */}
                <div className="border-t border-gray-200 rounded-b-lg overflow-hidden w-full">
                    <div className="px-4 py-3 flex items-center justify-between text-sm font-medium text-gray-600 bg-gray-50">
                        <button
                            onClick={toggleOpen}
                            className="flex items-center focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                        >
                            <span>View SQL Query</span>
                            <div className="transform transition-transform duration-300 ml-2">
                                {isOpen ? (
                                    <IconChevronDown className="text-gray-500" size={18} />
                                ) : (
                                    <IconChevronRight className="text-gray-500" size={18} />
                                )}
                            </div>
                        </button>

                        {isOpen && !isEditing && (
                            <button
                                onClick={handleEdit}
                                className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition rounded-md border border-gray-300 flex items-center"
                            >
                                <IconEdit size={16} className="mr-1" />
                                <span>Edit Query</span>
                            </button>
                        )}
                        {isOpen && isEditing && (
                            <div className="flex space-x-2">
                                <button
                                    onClick={handleCancel}
                                    className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 transition rounded-md border border-gray-300 flex items-center"
                                >
                                    <IconX size={16} className="mr-1" />
                                    <span>Cancel</span>
                                </button>
                                <button
                                    onClick={handleRun}
                                    className="p-1.5 text-gray-600 hover:text-green-600 hover:bg-green-50 transition rounded-md border border-gray-300 flex items-center"
                                >
                                    <IconPlayerPlayFilled size={16} className="mr-1" />
                                    <span>Run</span>
                                </button>
                            </div>
                        )}
                    </div>
                    <div
                        className={`transform transition-all duration-300 origin-top ${isOpen ? 'max-h-[500px] opacity-100 scale-y-100 mb-4' : 'max-h-0 opacity-0 scale-y-0'
                            }`}
                    >
                        <div className="bg-gray-900 text-gray-100 p-4 w-full">
                            {isEditing ? (
                                <textarea
                                    className="w-full h-40 p-2 text-sm font-mono text-white bg-gray-800 rounded-md"
                                    value={editedQuery}
                                    onChange={(e) => setEditedQuery(e.target.value)}
                                />
                            ) : (
                                <ReactMarkdown
                                    children={query ? `\`\`\`sql\n${query}\n\`\`\`` : 'No query provided.'}
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        code({ node, inline, className, children, ...props }) {
                                            const match = /language-(\w+)/.exec(className || '');
                                            return !inline && match ? (
                                                <SyntaxHighlighter
                                                    style={oneDark}
                                                    language={match[1]}
                                                    PreTag="div"
                                                    className="bg-gray-800 text-white rounded-md p-4 text-sm overflow-visible"
                                                    wrapLines
                                                    wrapLongLines
                                                    customStyle={{
                                                        wordBreak: 'break-word',
                                                        whiteSpace: 'pre-wrap',
                                                        overflowX: 'visible',
                                                        width: '100%',
                                                    }}
                                                    {...props}
                                                >
                                                    {String(children).replace(/\n$/, '')}
                                                </SyntaxHighlighter>
                                            ) : (
                                                <code className="bg-gray-800 text-white rounded-md px-2 py-1 break-words" {...props}>
                                                    {children}
                                                </code>
                                            );
                                        },
                                    }}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
