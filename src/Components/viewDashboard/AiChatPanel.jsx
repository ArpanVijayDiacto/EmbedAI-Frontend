

// // AiChatPanel.jsx
// import React, {
//     useContext,
//     useEffect,
//     useLayoutEffect,
//     useMemo,
//     useState,
//     useCallback,
//     useRef,
// } from "react";
// import axios from "axios";
// import jwt_decode from "jwt-decode";
// import { baseURL } from "../../constants";
// import { FeatureContext } from "../../context/FeatureContext.jsx";
// import AIInteractButton from "../../utils/AIInteractButton/AIInteractButton.jsx";

// // Import your conversation component
// import AiChatConversation from "./AiChatConversation.jsx";

// import {
//     RxCross2,
//     AiOutlineFullscreen,
//     TbDotsVertical,
//     TbPlus,
//     TbDatabase,
//     TbBookmarks,
//     TbMicrophone,
//     RiSendPlaneFill,
//     TbLoader2,
//     TbPlayerPause,
//     TbPlayerPlay,
//     TbCheck,
//     TbAlertTriangle
// } from "../../icons/Icons.jsx";

// // ----------------------------------------------------------------------
// // ✅ UTILITY: STREAM READER (Handles GET & POST SSE)
// // ----------------------------------------------------------------------

// // const streamResponse = async (url, options, onEvent, onError, onDone) => {
// //     try {
// //         const response = await fetch(url, options);

// //         if (!response.ok) {
// //             throw new Error(`HTTP Error: ${response.status}`);
// //         }

// //         const reader = response.body.getReader();
// //         const decoder = new TextDecoder();
// //         let buffer = "";

// //         while (true) {
// //             const { done, value } = await reader.read();
// //             if (done) break;

// //             buffer += decoder.decode(value, { stream: true });
// //             const lines = buffer.split("\n");

// //             // Process all complete lines (keep the last partial line in buffer)
// //             buffer = lines.pop();

// //             let currentEvent = null;

// //             for (const line of lines) {
// //                 if (line.startsWith("event: ")) {
// //                     currentEvent = line.substring(7).trim();
// //                 } else if (line.startsWith("data: ")) {
// //                     const dataStr = line.substring(6).trim();
// //                     if (!dataStr) continue;

// //                     try {
// //                         const data = JSON.parse(dataStr);
// //                         if (currentEvent) {
// //                             if (currentEvent === "done") {
// //                                 onDone(data);
// //                             } else if (currentEvent === "error") {
// //                                 onError(data);
// //                             } else {
// //                                 onEvent(currentEvent, data);
// //                             }
// //                         }
// //                     } catch (e) {
// //                         console.warn("Failed to parse SSE data:", dataStr);
// //                     }
// //                 }
// //             }
// //         }
// //     } catch (err) {
// //         onError({ message: err.message || "Network connection failed" });
// //     }
// // };

// const streamResponse = async (url, options, onEvent, onError, onDone) => {
//     try {
//         const response = await fetch(url, options);
//         if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
//         const reader = response.body.getReader();
//         const decoder = new TextDecoder();
//         let buffer = "";
//         while (true) {
//             const { done, value } = await reader.read();
//             if (done) break;
//             buffer += decoder.decode(value, { stream: true });
//             const lines = buffer.split("\n");
//             buffer = lines.pop();
//             let currentEvent = null;
//             for (const line of lines) {
//                 if (line.startsWith("event: ")) currentEvent = line.substring(7).trim();
//                 else if (line.startsWith("data: ")) {
//                     const dataStr = line.substring(6).trim();
//                     if (!dataStr) continue;
//                     try {
//                         const data = JSON.parse(dataStr);
//                         if (currentEvent) {
//                             if (currentEvent === "done") onDone(data);
//                             else if (currentEvent === "error") onError(data);
//                             else onEvent(currentEvent, data);
//                         }
//                     } catch (e) { console.warn("Failed to parse SSE data:", dataStr); }
//                 }
//             }
//         }
//     } catch (err) { onError({ message: err.message || "Network connection failed" }); }
// };

// // ----------------------------------------------------------------------
// // ✅ HELPER COMPONENTS (SavedQueries, Preview, Etc.)
// // ----------------------------------------------------------------------

// const SavedQueriesInner = ({ onClose }) => (
//     <div className="h-full flex flex-col min-w-0 bg-white">
//         <div className="h-[3.6rem] px-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
//             <div className="text-sm font-semibold text-slate-800">Saved Queries</div>
//             <button
//                 type="button"
//                 onClick={onClose}
//                 className="p-2 rounded-md border border-slate-200 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] transition-colors"
//                 aria-label="Close Saved Queries"
//                 title="Close"
//             >
//                 <RxCross2 className="w-4 h-4 text-slate-600" />
//             </button>
//         </div>
//         <div className="flex-1 p-3 overflow-auto text-sm text-slate-600">
//             <div className="rounded-lg border border-slate-200 p-4 bg-slate-50 text-center">
//                 <span className="text-xs text-slate-400">No saved queries yet.</span>
//             </div>
//         </div>
//     </div>
// );

// const DataPreviewInner = ({ onClose, isLoading, data, error }) => {
//     const [activeTab, setActiveTab] = useState(0);

//     const tableNames = useMemo(() => data ? Object.keys(data) : [], [data]);
//     const currentTableName = tableNames[activeTab];
//     const currentRows = currentTableName && data[currentTableName] ? data[currentTableName] : [];

//     const currentCols = useMemo(() => {
//         if (currentRows.length > 0) return Object.keys(currentRows[0]);
//         return [];
//     }, [currentRows]);

//     return (
//         <div className="h-full flex flex-col min-w-0 bg-white">
//             <div className="h-[3.6rem] px-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
//                 <div className="text-sm font-semibold text-slate-800">Data Preview <span className="text-xs font-normal text-slate-500">( upto 100 rows )</span></div>
//                 <button
//                     type="button"
//                     onClick={onClose}
//                     className="p-2 rounded-md border border-slate-200 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] transition-colors"
//                     title="Close"
//                 >
//                     <RxCross2 className="w-4 h-4 text-slate-600" />
//                 </button>
//             </div>

//             <div className="flex-1 overflow-hidden flex flex-col">
//                 {isLoading ? (
//                     <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-500">
//                         <TbLoader2 className="w-8 h-8 animate-spin text-[var(--brand-button-primary-bg)]" />
//                         <span className="text-xs font-medium animate-pulse">Loading Data, please wait...</span>
//                     </div>
//                 ) : error ? (
//                     <div className="flex-1 flex flex-col items-center justify-center gap-3 text-red-500 p-6 text-center">
//                         <TbAlertTriangle className="w-8 h-8" />
//                         <span className="text-xs font-medium">{error}</span>
//                     </div>
//                 ) : tableNames.length === 0 ? (
//                     <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
//                         <span className="text-xs">No data preview available.</span>
//                     </div>
//                 ) : (
//                     <>
//                         <div className={`px-4 pt-4 pb-2 border-b border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar ${tableNames.length <= 1 ? "hidden" : ""}`}>
//                             {tableNames.map((name, idx) => (
//                                 <button
//                                     key={name}
//                                     onClick={() => setActiveTab(idx)}
//                                     className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${activeTab === idx
//                                         ? "bg-[var(--brand-button-primary-bg)] text-white shadow-sm"
//                                         : "bg-slate-50 text-slate-600 hover:bg-slate-100"
//                                         }`}
//                                 >
//                                     {name}
//                                 </button>
//                             ))}
//                         </div>

//                         <div className="flex-1 flex flex-col min-h-0 p-4">
//                             <div className="flex-1 rounded-lg border border-slate-200 overflow-auto bg-white shadow-sm relative">
//                                 <table className="w-full text-left text-xs border-collapse">
//                                     <thead className="bg-slate-50 text-slate-500 font-semibold sticky top-0 z-10 shadow-sm">
//                                         <tr>
//                                             {currentCols.length > 0 ? (
//                                                 currentCols.map((col) => (
//                                                     <th key={col} className="px-3 py-2.5 border-b border-slate-200 whitespace-nowrap bg-slate-50 min-w-[120px]">
//                                                         {col}
//                                                     </th>
//                                                 ))
//                                             ) : (
//                                                 <th className="px-3 py-2.5 bg-slate-50">No Columns</th>
//                                             )}
//                                         </tr>
//                                     </thead>
//                                     <tbody className="divide-y divide-slate-100 text-slate-600 bg-white">
//                                         {currentRows.length > 0 ? (
//                                             currentRows.map((row, rIdx) => (
//                                                 <tr key={rIdx} className="hover:bg-slate-50/50 transition-colors">
//                                                     {currentCols.map((col, cIdx) => (
//                                                         <td key={cIdx} className="px-3 py-2 whitespace-nowrap max-w-[200px] truncate border-b border-slate-50 last:border-0">
//                                                             {row[col] !== null && row[col] !== undefined ? String(row[col]) : <span className="text-slate-300 italic">null</span>}
//                                                         </td>
//                                                     ))}
//                                                 </tr>
//                                             ))
//                                         ) : (
//                                             <tr>
//                                                 <td colSpan={currentCols.length || 1} className="px-3 py-8 text-center text-slate-400">
//                                                     No rows found
//                                                 </td>
//                                             </tr>
//                                         )}
//                                     </tbody>
//                                 </table>
//                             </div>
//                             <div className="mt-2 shrink-0 text-center text-[10px] text-slate-400">
//                                 Showing sample data for {currentTableName}
//                             </div>
//                         </div>
//                     </>
//                 )}
//             </div>
//         </div>
//     );
// };

// const SuggestionsTray = ({ isLoading, questions, onSelect, onClose, error }) => {
//     return (
//         <div className="absolute bottom-full left-0 right-0 mb-3 mx-1 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden animate-in slide-in-from-bottom-2 fade-in duration-200 z-20">
//             <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
//                 <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Suggested Questions</span>
//                 <button
//                     type="button"
//                     onClick={onClose}
//                     className="p-1 rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
//                 >
//                     <RxCross2 className="w-3.5 h-3.5" />
//                 </button>
//             </div>

//             {isLoading ? (
//                 <div className="p-6 flex flex-col items-center justify-center gap-3 text-slate-500">
//                     <TbLoader2 className="w-6 h-6 animate-spin text-[var(--brand-button-primary-bg)]" />
//                     <span className="text-xs font-medium">Generating questions for you...</span>
//                 </div>
//             ) : error ? (
//                 <div className="p-4 text-center text-xs text-red-500">
//                     {error}
//                 </div>
//             ) : questions && questions.length > 0 ? (
//                 <div className="p-2 grid grid-cols-1 gap-1">
//                     {questions.map((q, idx) => (
//                         <button
//                             key={idx}
//                             type="button"
//                             onClick={() => onSelect(q)}
//                             className="w-full text-left px-4 py-3 rounded-lg hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] text-sm text-slate-700 transition-colors truncate"
//                         >
//                             {q}
//                         </button>
//                     ))}
//                 </div>
//             ) : (
//                 <div className="p-4 text-center text-xs text-slate-400">
//                     No suggestions available.
//                 </div>
//             )}
//         </div>
//     );
// };



// const ChatFooter = ({
//     prompt,
//     setPrompt,
//     micState,
//     startMic,
//     pauseMic,
//     resumeMic,
//     finishMic,
//     micError,
//     inputRef,
//     onSubmit,
//     handlePromptChange,
//     onToggleSuggestions,
//     suggestionsOpen,
//     suggestionsLoading,
//     suggestionsError,
//     suggestionsList,
//     onToggleSaved
// }) => (
//     <div className="shrink-0 bg-slate-50/50 px-4 pb-4 pt-2 relative">
//         <form onSubmit={onSubmit} className="w-full min-w-[20rem] max-w-3xl mx-auto relative">

//             {suggestionsOpen && (
//                 <SuggestionsTray
//                     isLoading={suggestionsLoading}
//                     error={suggestionsError}
//                     questions={suggestionsList}
//                     onClose={onToggleSuggestions}
//                     onSelect={(q) => {
//                         setPrompt(q);
//                         onToggleSuggestions();
//                     }}
//                 />
//             )}

//             <div className="relative w-full rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50 transition-shadow focus-within:shadow-xl focus-within:border-[var(--brand-button-primary-bg)] flex flex-col overflow-hidden z-10">
//                 <input
//                     ref={inputRef}
//                     value={prompt}
//                     onChange={handlePromptChange}
//                     placeholder="Ask anything..."
//                     className="w-full bg-white outline-none pl-5 pr-5 pt-4 pb-4 text-[11px] 2xl:text-sm text-slate-800 placeholder:text-slate-400"
//                     autoComplete="off"
//                 />
//                 <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-t border-slate-200">
//                     <div className="flex items-center gap-4">
//                         {micState === "idle" ? (
//                             <button type="button" onClick={startMic} className="group flex items-center gap-1.5 text-slate-500 hover:text-[var(--brand-button-primary-bg)] transition-colors">
//                                 <TbMicrophone className="w-4 h-4 2xl:w-5 2xl:h-5" />
//                                 <span className="text-[11px] 2xl:text-sm font-medium">Voice Message</span>
//                             </button>
//                         ) : (
//                             <div className="flex items-center gap-2 animate-in fade-in zoom-in duration-200">
//                                 {micState === "starting" && <TbLoader2 className="w-4 h-4 2xl:w-5 2xl:h-5 text-slate-500 animate-spin" />}
//                                 {(micState === "listening" || micState === "paused") && (
//                                     <>
//                                         {micState === "listening" ? (
//                                             <button type="button" onClick={pauseMic} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors" title="Pause"><TbPlayerPause className="w-4 h-4 2xl:w-5 2xl:h-5" /></button>
//                                         ) : (
//                                             <button type="button" onClick={resumeMic} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors" title="Resume"><TbPlayerPlay className="w-4 h-4 2xl:w-5 2xl:h-5" /></button>
//                                         )}
//                                         <button type="button" onClick={finishMic} className="p-1.5 rounded-lg bg-[var(--brand-button-primary-bg)] text-white hover:opacity-90 shadow-sm transition-all" title="Finish"><TbCheck className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" /></button>
//                                     </>
//                                 )}
//                             </div>
//                         )}
//                         {micState === "idle" && (
//                             <button type="button" onClick={onToggleSuggestions} className={`group flex items-center gap-1.5 transition-colors ${suggestionsOpen ? "text-[var(--brand-button-primary-bg)]" : "text-slate-500 hover:text-[var(--brand-button-primary-bg)]"}`}>
//                                 <TbBookmarks className="w-4 h-4 2xl:w-5 2xl:h-5" />
//                                 <span className="text-[11px] 2xl:text-sm font-medium">Suggested Questions</span>
//                             </button>
//                         )}
//                     </div>
//                     <button type="submit" disabled={!prompt.trim()} className={`p-2 rounded-xl flex items-center justify-center transition-all duration-200 ${prompt.trim() ? "bg-[var(--brand-button-primary-bg)] hover:opacity-90 text-white shadow-md transform hover:scale-105" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`} title="Send"><RiSendPlaneFill className="w-4 h-4 2xl:w-5 2xl:h-5" /></button>
//                 </div>
//             </div>
//             {micError && <div className="mt-2 text-center text-xs text-red-500 font-medium">{micError}</div>}
//         </form>
//     </div>
// );



// // ----------------------------------------------------------------------
// // ✅ MAIN COMPONENT: AiChatPanel
// // ----------------------------------------------------------------------

// export default function AiChatPanel({ dashboardId, token, children }) {
//     const featureObject = useContext(FeatureContext);

//     const [isAiEnabled, setIsAiEnabled] = useState(null);
//     const [aiOpen, setAiOpen] = useState(false);
//     const [aiFullscreen, setAiFullscreen] = useState(false);

//     // ✅ Asset State
//     const [assetId, setAssetId] = useState("");
//     const [assetInfo, setAssetInfo] = useState(null);

//     // ✅ Data/Suggestions State
//     const [recommendations, setRecommendations] = useState(null);
//     const [detailsLoading, setDetailsLoading] = useState(false);
//     const [detailsError, setDetailsError] = useState("");

//     // UI States
//     const [isMenuOpen, setIsMenuOpen] = useState(false);
//     const menuRef = useRef(null);
//     const [savedOpen, setSavedOpen] = useState(false);
//     const [dataPreviewOpen, setDataPreviewOpen] = useState(false);
//     const [suggestionsOpen, setSuggestionsOpen] = useState(false);

//     // Chat States
//     const [prompt, setPrompt] = useState("");
//     const [messages, setMessages] = useState([]);
//     const [micState, setMicState] = useState("idle");
//     const [micError, setMicError] = useState("");

//     const recognitionRef = useRef(null);
//     const micStartTimerRef = useRef(null);
//     const inputRef = useRef(null);

//     const dockWidthClass = "w-[30rem] 2xl:w-[35rem]";
//     const panelWidthClass = aiFullscreen ? "w-full" : dockWidthClass;

//     // Scroll Fix
//     useLayoutEffect(() => {
//         if (aiOpen && inputRef.current) {
//             inputRef.current.scrollLeft = 0;
//             requestAnimationFrame(() => {
//                 if (inputRef.current) inputRef.current.scrollLeft = 0;
//             });
//         }
//     }, [aiOpen]);

//     // 1️⃣ Fetch Asset Info
//     useEffect(() => {
//         if (!dashboardId) return;
//         const fetchAssetInfo = async () => {
//             try {
//                 const { data } = await axios.get(`${baseURL}/dashboard-asset-info/${dashboardId}`, {
//                     headers: { accessToken: token }
//                 });
//                 setAssetInfo(data);
//                 setAssetId(data.assetId);
//             } catch (err) {
//                 console.warn("Asset info lookup failed:", err);
//             }
//         };
//         fetchAssetInfo();
//     }, [dashboardId, token]);

//     // 2️⃣ Fetch Details (Suggestions)
//     const fetchAssetDetails = useCallback(async () => {
//         if (!assetId || recommendations) return;

//         setDetailsLoading(true);
//         setDetailsError("");

//         try {
//             let adminId;
//             try {
//                 const decoded = jwt_decode(token);
//                 adminId = decoded?.adminId;
//             } catch (e) { console.error("Token decode failed", e); }

//             const { data } = await axios.get(
//                 `${baseURL}/v1/ai/api/recommended-questions/${assetId}`,
//                 {
//                     headers: { accessToken: token },
//                     params: {
//                         userDetails: JSON.stringify({ adminId }),
//                         dashboardId: dashboardId
//                     }
//                 }
//             );

//             const suggestedQuestions = data.suggestedQuestions || data.recommended_questions || [];

//             let sample = data.data_sample || [];
//             let normalizedSamples = {};

//             if (sample && !Array.isArray(sample)) {
//                 normalizedSamples = { ...sample };
//             } else if (Array.isArray(sample) && sample.length > 0) {
//                 const tableNames = Object.keys(data.table_info || {});
//                 const firstTable = tableNames.length > 0 ? tableNames[0] : "Data_Preview";
//                 normalizedSamples[firstTable] = sample;
//             }

//             setRecommendations({
//                 suggestedQuestions,
//                 data_sample: normalizedSamples,
//                 table_info: data.table_info || {}
//             });

//         } catch (e) {
//             console.error("Error fetching recommended questions:", e);
//             setDetailsError("Unable to load suggestions.");
//         } finally {
//             setDetailsLoading(false);
//         }
//     }, [assetId, dashboardId, token, recommendations]);

//     // --- TOGGLE HANDLERS ---

//     const openAiPanel = useCallback(() => setAiOpen(true), []);

//     const closeAiPanel = useCallback(() => {
//         setAiOpen(false);
//         setAiFullscreen(false);
//         setIsMenuOpen(false);
//         setSavedOpen(false);
//         setDataPreviewOpen(false);
//         setSuggestionsOpen(false);
//     }, []);

//     const toggleAiFullscreen = useCallback(() => {
//         setAiOpen(true);
//         setAiFullscreen((v) => !v);
//         setIsMenuOpen(false);
//     }, []);

//     const toggleSavedQueries = useCallback(() => {
//         if (!savedOpen) setDataPreviewOpen(false);
//         setSavedOpen((v) => !v);
//         setIsMenuOpen(false);
//     }, [savedOpen]);

//     const closeSavedQueries = useCallback(() => setSavedOpen(false), []);

//     const toggleDataPreview = useCallback(() => {
//         if (dataPreviewOpen) {
//             setDataPreviewOpen(false);
//         } else {
//             setSavedOpen(false);
//             setSuggestionsOpen(false);
//             setDataPreviewOpen(true);
//             fetchAssetDetails();
//         }
//         setIsMenuOpen(false);
//     }, [dataPreviewOpen, fetchAssetDetails]);

//     const closeDataPreview = useCallback(() => setDataPreviewOpen(false), []);

//     const handleToggleSuggestions = useCallback(() => {
//         if (suggestionsOpen) {
//             setSuggestionsOpen(false);
//         } else {
//             setSuggestionsOpen(true);
//             fetchAssetDetails();
//         }
//     }, [suggestionsOpen, fetchAssetDetails]);

//     useEffect(() => {
//         if (!isMenuOpen) return;
//         const onDocClick = (e) => {
//             if (menuRef.current && !menuRef.current.contains(e.target)) {
//                 setIsMenuOpen(false);
//             }
//         };
//         document.addEventListener("mousedown", onDocClick);
//         return () => document.removeEventListener("mousedown", onDocClick);
//     }, [isMenuOpen]);

//     useEffect(() => {
//         let alive = true;
//         if (!dashboardId) return;
//         const fetchAiFlag = async () => {
//             try {
//                 if (!featureObject?.["AI Chat"]) {
//                     if (alive) setIsAiEnabled(false);
//                     return;
//                 }
//                 const resp = await fetch(`${baseURL}/ai-flag/${dashboardId}`, {
//                     method: "GET",
//                     headers: { accessToken: token },
//                 });
//                 if (!alive) return;
//                 if (!resp.ok) {
//                     setIsAiEnabled(false);
//                     return;
//                 }
//                 const json = await resp.json().catch(() => ({}));
//                 setIsAiEnabled(Boolean(json?.isAiEnabled));
//             } catch (e) {
//                 if (alive) setIsAiEnabled(false);
//             }
//         };
//         fetchAiFlag();
//         return () => { alive = false; };
//     }, [dashboardId, token, featureObject]);

//     useEffect(() => {
//         if (isAiEnabled === false) closeAiPanel();
//     }, [isAiEnabled, closeAiPanel]);

//     useEffect(() => {
//         return () => {
//             if (micStartTimerRef.current) clearTimeout(micStartTimerRef.current);
//             try { recognitionRef.current?.stop?.(); } catch { }
//             recognitionRef.current = null;
//         };
//     }, []);

//     const startMic = () => { }; const pauseMic = () => { }; const resumeMic = () => { }; const finishMic = () => { }; const handlePromptChange = (e) => setPrompt(e.target.value);


//     // ----------------------------------------------------------------------
//     // ✅ CORE API HANDLER (Reusable)
//     // ----------------------------------------------------------------------
//     const executeAiRequest = useCallback((payload, targetMessageId) => {
//         const isExcel = assetInfo?.database_type?.toLowerCase() === "excel" || assetInfo?.database_type?.toLowerCase() === "csv";
//         const endpoint = isExcel
//             ? `${baseURL}/v1/ai/api/ask-question-for-excel/${assetId}`
//             : `${baseURL}/v1/ai/api/ask-question/${assetId}`;

//         const options = {
//             method: isExcel ? "POST" : "GET",
//             headers: { "Content-Type": "application/json", accessToken: token }
//         };

//         let finalUrl = endpoint;
//         const params = new URLSearchParams();
//         params.append("payload", JSON.stringify(payload));
//         finalUrl = `${endpoint}?${params.toString()}`;

//         streamResponse(
//             finalUrl,
//             options,
//             // ON EVENT
//             (type, data) => {
//                 if (type === "progress") {
//                     setMessages(prev => prev.map(m =>
//                         m.id === targetMessageId
//                             ? { ...m, stepInfo: { step: data.step, message: data.message } }
//                             : m
//                     ));
//                 }
//             },
//             // ON ERROR
//             (errData) => {
//                 setMessages(prev => prev.map(m =>
//                     m.id === targetMessageId
//                         ? { ...m, loading: false, status: "error", errorMsg: errData.message || "Something went wrong" }
//                         : m
//                 ));
//             },
//             // ON DONE
//             (doneData) => {
//                 setMessages(prev => prev.map(m =>
//                     m.id === targetMessageId
//                         ? {
//                             ...m,
//                             loading: false,
//                             status: "success",
//                             data: doneData.result,
//                             sql: doneData.query
//                         }
//                         : m
//                 ));
//             }
//         );
//     }, [assetId, assetInfo, token]);


//     // ----------------------------------------------------------------------
//     // ✅ HANDLE NEW MESSAGE
//     // ----------------------------------------------------------------------
//     // const handleSend = useCallback(() => {
//     //     const text = String(prompt || "").trim();
//     //     if (!text || !assetId) return;

//     //     setSuggestionsOpen(false);
//     //     setPrompt("");

//     //     const userMsg = { id: Date.now(), role: 'user', text };
//     //     const aiMsgId = Date.now() + 1;

//     //     // Initial AI State
//     //     const aiMsg = { 
//     //         id: aiMsgId, 
//     //         role: 'ai', 
//     //         loading: true, 
//     //         status: "thinking",
//     //         stepInfo: { step: 1, message: "Initializing..." }, 
//     //         data: null, 
//     //         sql: null,
//     //         errorMsg: null
//     //     };

//     //     setMessages(prev => [...prev, userMsg, aiMsg]);

//     //     // Trigger API
//     //     executeAiRequest({ question: text }, aiMsgId);

//     // }, [prompt, assetId, executeAiRequest]);

//     // ✅ SEND LOGIC WITH STREAMING
//     const handleSend = useCallback(() => {
//         const text = String(prompt || "").trim();
//         if (!text || !assetId) return;

//         setSuggestionsOpen(false);
//         setPrompt("");

//         // 1. Create User Message
//         const userMsg = { id: Date.now(), role: 'user', text };

//         // 2. Create AI Placeholder (Loading State)
//         const aiMsgId = Date.now() + 1;
//         const aiMsg = {
//             id: aiMsgId,
//             role: 'ai',
//             loading: true,
//             status: "thinking", // thinking | success | error
//             stepInfo: { step: 1, message: "Initializing..." },
//             data: null,
//             sql: null,
//             errorMsg: null
//         };

//         setMessages(prev => [...prev, userMsg, aiMsg]);

//         // Trigger API
//         executeAiRequest({ question: text }, aiMsgId);

//         // 3. Prepare Request
//         const isExcel = assetInfo?.database_type?.toLowerCase() === "excel" || assetInfo?.database_type?.toLowerCase() === "csv";

//         const endpoint = isExcel
//             ? `${baseURL}/v1/ai/api/ask-question-for-excel/${assetId}`
//             : `${baseURL}/v1/ai/api/ask-question/${assetId}`;

//         const payload = {
//             question: text,
//         };

//         const options = {
//             method: isExcel ? "POST" : "GET",
//             headers: {
//                 "Content-Type": "application/json",
//                 accessToken: token
//             }
//         };

//         let finalUrl = endpoint;
//         const params = new URLSearchParams();
//         params.append("payload", JSON.stringify(payload));
//         finalUrl = `${endpoint}?${params.toString()}`;

//         streamResponse(
//             finalUrl,
//             options,
//             // ON EVENT
//             (type, data) => {
//                 if (type === "progress") {
//                     setMessages(prev => prev.map(m =>
//                         m.id === aiMsgId
//                             ? { ...m, stepInfo: { step: data.step, message: data.message } }
//                             : m
//                     ));
//                 }
//             },
//             // ON ERROR
//             (errData) => {
//                 setMessages(prev => prev.map(m =>
//                     m.id === aiMsgId
//                         ? { ...m, loading: false, status: "error", errorMsg: errData.message || "Something went wrong" }
//                         : m
//                 ));
//             },
//             // ON DONE
//             (doneData) => {
//                 setMessages(prev => prev.map(m =>
//                     m.id === aiMsgId
//                         ? {
//                             ...m,
//                             loading: false,
//                             status: "success",
//                             data: doneData.result,
//                             sql: doneData.query
//                         }
//                         : m
//                 ));
//             }
//         );

//     }, [prompt, assetId, assetInfo, executeAiRequest, token]);

//     // ----------------------------------------------------------------------
//     // ✅ HANDLE SQL EDIT & RE-RUN
//     // ----------------------------------------------------------------------
//     const handleRunUpdate = useCallback((messageId, newSqlQuery) => {
//         // 1. Reset the UI for this specific message to "Thinking" state
//         setMessages(prev => prev.map(m => {
//             if (m.id === messageId) {
//                 return {
//                     ...m,
//                     loading: true,
//                     status: "thinking",
//                     stepInfo: { step: 1, message: "Executing updated query..." },
//                     // Keep data/sql purely for fallback if needed, but UI will show loader
//                 };
//             }
//             return m;
//         }));

//         // 2. Trigger API with `queryInput` (Bypasses AI generation)
//         executeAiRequest({ queryInput: newSqlQuery }, messageId);

//     }, [executeAiRequest]);

//     const handleRetry = useCallback((messageId) => console.log("Retry", messageId), []);

//     const onSubmit = useCallback((e) => { e.preventDefault(); handleSend(); }, [handleSend]);

//     // --- UI Helpers ---
//     const HeaderIconBtn = ({ onClick, title, children }) => (
//         <button type="button" onClick={onClick} title={title} className="group flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] transition-all duration-200 shrink-0">
//             {children}
//         </button>
//     );

//     const DropdownItem = ({ onClick, Icon, label }) => (
//         <button type="button" className="w-full flex items-center px-3 py-2 text-left text-gray-700 hover:bg-gray-50" onClick={onClick}>
//             <Icon className="w-4 h-4 mr-3 shrink-0" />
//             <span className="text-sm">{label}</span>
//         </button>
//     );

//     const openButton = useMemo(() => {
//         if (isAiEnabled === null) return <div className="h-9 w-[140px] rounded-md bg-gray-200 animate-pulse" />;
//         if (!isAiEnabled) return null;
//         return (<span className="inline-flex"><AIInteractButton onClick={() => aiOpen ? closeAiPanel() : openAiPanel()} text="ASSISTANT" /></span>);
//     }, [isAiEnabled, aiOpen, openAiPanel, closeAiPanel]);

//     const content = typeof children === "function" ? children({ openButton }) : children;

//     // ---------------------------------------
//     // RENDER
//     // ---------------------------------------
//     return (
//         <div className="flex h-full w-full min-h-0">
//             <div className="flex-1 min-w-0 min-h-0">{content}</div>

//             <aside
//                 className={[
//                     "h-full border-l border-slate-200 bg-white overflow-hidden",
//                     "transition-[width] duration-200 ease-out",
//                     aiOpen ? panelWidthClass : "w-0",
//                 ].join(" ")}
//                 aria-hidden={!aiOpen}
//             >
//                 {aiOpen && (
//                     <div className={`h-full ${panelWidthClass} flex flex-col min-w-0 shrink-0 overflow-x-hidden`}>

//                         {/* Sticky Header */}
//                         <div className="sticky top-0 z-10 h-[4.2rem] px-4 border-b border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
//                             <div className="min-w-0">
//                                 <div className="text-sm font-semibold text-slate-800 truncate">AI Assistant</div>
//                                 <div className="text-[11px] text-slate-500 truncate">Ask questions, run queries, preview data</div>
//                             </div>
//                             <div className="flex items-center gap-1 shrink-0">
//                                 <HeaderIconBtn onClick={toggleAiFullscreen} title={aiFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
//                                     <AiOutlineFullscreen className="w-4 h-4" />
//                                 </HeaderIconBtn>
//                                 <HeaderIconBtn onClick={closeAiPanel} title="Close">
//                                     <RxCross2 className="w-4 h-4" />
//                                 </HeaderIconBtn>
//                                 <div className="relative" ref={menuRef}>
//                                     <button onClick={() => setIsMenuOpen((o) => !o)} className="py-[9px] px-2 border rounded-lg text-gray-500 hover:bg-gray-100">
//                                         <TbDotsVertical className={`w-4 h-4 transition-transform duration-200 ${isMenuOpen ? "rotate-90" : ""}`} />
//                                     </button>
//                                     {isMenuOpen && (
//                                         <div className="absolute right-0 mt-1 w-56 bg-white border border-gray-200 rounded-md shadow-lg z-20">
//                                             <div className="py-1">
//                                                 <DropdownItem Icon={TbPlus} label="New Chat" onClick={() => setMessages([])} />
//                                                 <DropdownItem Icon={TbDatabase} label="Data Preview" onClick={toggleDataPreview} />
//                                                 <DropdownItem Icon={TbBookmarks} label="Saved Queries" onClick={toggleSavedQueries} />
//                                             </div>
//                                         </div>
//                                     )}
//                                 </div>
//                             </div>
//                         </div>

//                         {/* BODY AREA */}
//                         {aiFullscreen ? (
//                             <div className="flex-1 min-h-0 flex overflow-hidden">
//                                 <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
//                                     <AiChatConversation
//                                         messages={messages}
//                                         onPickSuggestion={(q) => setPrompt(q)}
//                                         isDocked={false}
//                                         onThinkingComplete={() => { }}
//                                         onRetry={handleRetry}
//                                         onRunUpdate={handleRunUpdate}
//                                     />
//                                     <ChatFooter
//                                         prompt={prompt}
//                                         setPrompt={setPrompt}
//                                         micState={micState}
//                                         startMic={startMic}
//                                         pauseMic={pauseMic}
//                                         resumeMic={resumeMic}
//                                         finishMic={finishMic}
//                                         micError={micError}
//                                         inputRef={inputRef}
//                                         onSubmit={onSubmit}
//                                         handlePromptChange={handlePromptChange}
//                                         onToggleSuggestions={handleToggleSuggestions}
//                                         suggestionsOpen={suggestionsOpen}
//                                         suggestionsLoading={detailsLoading}
//                                         suggestionsError={detailsError}
//                                         suggestionsList={recommendations?.suggestedQuestions}
//                                         onToggleSaved={toggleSavedQueries}
//                                     />
//                                 </div>
//                                 <aside className={`h-full border-l border-slate-200 bg-white overflow-hidden transition-[width] duration-200 ease-out ${savedOpen || dataPreviewOpen ? dockWidthClass : "w-0"}`}>
//                                     {savedOpen && <SavedQueriesInner onClose={closeSavedQueries} />}
//                                     {dataPreviewOpen && <DataPreviewInner onClose={closeDataPreview} isLoading={detailsLoading} data={recommendations?.data_sample} error={detailsError} />}
//                                 </aside>
//                             </div>
//                         ) : (
//                             <div className="flex-1 min-h-0 relative flex flex-col overflow-hidden">
//                                 <AiChatConversation
//                                     messages={messages}
//                                     onPickSuggestion={(q) => setPrompt(q)}
//                                     isDocked={true}
//                                     onThinkingComplete={() => { }}
//                                     onRetry={handleRetry}
//                                     onRunUpdate={handleRunUpdate}
//                                 />
//                                 <ChatFooter
//                                     prompt={prompt}
//                                     setPrompt={setPrompt}
//                                     micState={micState}
//                                     startMic={startMic}
//                                     pauseMic={pauseMic}
//                                     resumeMic={resumeMic}
//                                     finishMic={finishMic}
//                                     micError={micError}
//                                     inputRef={inputRef}
//                                     onSubmit={onSubmit}
//                                     handlePromptChange={handlePromptChange}
//                                     onToggleSuggestions={handleToggleSuggestions}
//                                     suggestionsOpen={suggestionsOpen}
//                                     suggestionsLoading={detailsLoading}
//                                     suggestionsError={detailsError}
//                                     suggestionsList={recommendations?.suggestedQuestions}
//                                     onToggleSaved={toggleSavedQueries}
//                                 />
//                                 <div className={`absolute inset-0 bg-white z-10 transition-[opacity,transform] duration-200 ease-out ${savedOpen || dataPreviewOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full pointer-events-none"}`}>
//                                     {savedOpen && <SavedQueriesInner onClose={closeSavedQueries} />}
//                                     {dataPreviewOpen && <DataPreviewInner onClose={closeDataPreview} isLoading={detailsLoading} data={recommendations?.data_sample} error={detailsError} />}
//                                 </div>
//                             </div>
//                         )}
//                     </div>
//                 )}
//             </aside>
//         </div>
//     );
// }

import React, {
    useContext,
    useEffect,
    useLayoutEffect,
    useMemo,
    useState,
    useCallback,
    useRef,
} from "react";
import axios from "axios";
import jwt_decode from "jwt-decode";
import { baseURL } from "../../constants";
import { FeatureContext } from "../../context/FeatureContext.jsx";
import AIInteractButton from "../../utils/AIInteractButton/AIInteractButton.jsx";
import AiChatConversation from "./AiChatConversation.jsx";

import {
    RxCross2,
    AiOutlineFullscreen,
    TbDotsVertical,
    TbPlus,
    TbDatabase,
    TbBookmarks,
    TbMicrophone,
    RiSendPlaneFill,
    TbLoader2,
    TbPlayerPause,
    TbPlayerPlay,
    TbCheck,
    TbAlertTriangle
} from "../../icons/Icons.jsx";

// ----------------------------------------------------------------------
// ✅ UTILITY: STREAM READER (Handles GET & POST SSE)
// ----------------------------------------------------------------------

const streamResponse = async (url, options, onEvent, onError, onDone) => {
    try {
        const response = await fetch(url, options);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");

            // Process all complete lines (keep the last partial line in buffer)
            buffer = lines.pop();

            let currentEvent = null;

            for (const line of lines) {
                if (line.startsWith("event: ")) {
                    currentEvent = line.substring(7).trim();
                } else if (line.startsWith("data: ")) {
                    const dataStr = line.substring(6).trim();
                    if (!dataStr) continue;

                    try {
                        const data = JSON.parse(dataStr);
                        if (currentEvent) {
                            if (currentEvent === "done") {
                                onDone(data);
                            } else if (currentEvent === "error") {
                                onError(data);
                            } else {
                                onEvent(currentEvent, data);
                            }
                        }
                    } catch (e) {
                        console.warn("Failed to parse SSE data:", dataStr);
                    }
                }
            }
        }
    } catch (err) {
        onError({ message: err.message || "Network connection failed" });
    }
};

// ----------------------------------------------------------------------
// ✅ HELPER COMPONENTS (SavedQueries, Preview, Etc.)
// ----------------------------------------------------------------------

const SavedQueriesInner = ({ onClose }) => (
    <div className="h-full flex flex-col min-w-0 bg-white">
        <div className="h-[3.6rem] px-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
            <div className="text-sm font-semibold text-slate-800">
                Saved Queries
            </div>
            <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-md border border-slate-200 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] transition-colors"
                aria-label="Close Saved Queries"
                title="Close"
            >
                <RxCross2 className="w-4 h-4 text-slate-600" />
            </button>
        </div>
        <div className="flex-1 p-3 overflow-auto text-sm text-slate-600">
            <div className="rounded-lg border border-slate-200 p-4 bg-slate-50 text-center">
                <span className="text-xs text-slate-400">No saved queries yet.</span>
            </div>
        </div>
    </div>
);

const DataPreviewInner = ({ onClose, isLoading, data, error }) => {
    const [activeTab, setActiveTab] = useState(0);

    const tableNames = useMemo(() => (data ? Object.keys(data) : []), [data]);
    const currentTableName = tableNames[activeTab];
    const currentRows =
        currentTableName && data[currentTableName] ? data[currentTableName] : [];

    const currentCols = useMemo(() => {
        if (currentRows.length > 0) return Object.keys(currentRows[0]);
        return [];
    }, [currentRows]);

    return (
        <div className="h-full flex flex-col min-w-0 bg-white">
            <div className="h-[3.6rem] px-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
                <div className="text-sm font-semibold text-slate-800">
                    Data Preview{" "}
                    <span className="text-xs font-normal text-slate-500">
                        ( upto 100 rows )
                    </span>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="p-2 rounded-md border border-slate-200 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] transition-colors"
                    title="Close"
                >
                    <RxCross2 className="w-4 h-4 text-slate-600" />
                </button>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
                {isLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-500">
                        <TbLoader2 className="w-8 h-8 animate-spin text-[var(--brand-button-primary-bg)]" />
                        <span className="text-xs font-medium animate-pulse">
                            Loading Data, please wait...
                        </span>
                    </div>
                ) : error ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-red-500 p-6 text-center">
                        <TbAlertTriangle className="w-8 h-8" />
                        <span className="text-xs font-medium">{error}</span>
                    </div>
                ) : tableNames.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                        <span className="text-xs">No data preview available.</span>
                    </div>
                ) : (
                    <>
                        <div
                            className={`px-4 pt-4 pb-2 border-b border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar ${tableNames.length <= 1 ? "hidden" : ""
                                }`}
                        >
                            {tableNames.map((name, idx) => (
                                <button
                                    key={name}
                                    onClick={() => setActiveTab(idx)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${activeTab === idx
                                        ? "bg-[var(--brand-button-primary-bg)] text-white shadow-sm"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                                        }`}
                                >
                                    {name}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 flex flex-col min-h-0 p-4">
                            <div className="flex-1 rounded-lg border border-slate-200 overflow-auto bg-white shadow-sm relative">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead className="bg-slate-50 text-slate-500 font-semibold sticky top-0 z-10 shadow-sm">
                                        <tr>
                                            {currentCols.length > 0 ? (
                                                currentCols.map((col) => (
                                                    <th
                                                        key={col}
                                                        className="px-3 py-2.5 border-b border-slate-200 whitespace-nowrap bg-slate-50 min-w-[120px]"
                                                    >
                                                        {col}
                                                    </th>
                                                ))
                                            ) : (
                                                <th className="px-3 py-2.5 bg-slate-50">
                                                    No Columns
                                                </th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-slate-600 bg-white">
                                        {currentRows.length > 0 ? (
                                            currentRows.map((row, rIdx) => (
                                                <tr
                                                    key={rIdx}
                                                    className="hover:bg-slate-50/50 transition-colors"
                                                >
                                                    {currentCols.map((col, cIdx) => (
                                                        <td
                                                            key={cIdx}
                                                            className="px-3 py-2 whitespace-nowrap max-w-[200px] truncate border-b border-slate-50 last:border-0"
                                                        >
                                                            {row[col] !== null && row[col] !== undefined ? (
                                                                String(row[col])
                                                            ) : (
                                                                <span className="text-slate-300 italic">
                                                                    null
                                                                </span>
                                                            )}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan={currentCols.length || 1}
                                                    className="px-3 py-8 text-center text-slate-400"
                                                >
                                                    No rows found
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            <div className="mt-2 shrink-0 text-center text-[10px] text-slate-400">
                                Showing sample data for {currentTableName}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

const SuggestionsTray = ({
    isLoading,
    questions,
    onSelect,
    onClose,
    error,
}) => {
    return (
        <div className="absolute bottom-full left-0 right-0 mb-3 mx-1 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden animate-in slide-in-from-bottom-2 fade-in duration-200 z-20">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                    Suggested Questions
                </span>
                <button
                    type="button"
                    onClick={onClose}
                    className="p-1 rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
                >
                    <RxCross2 className="w-3.5 h-3.5" />
                </button>
            </div>

            {isLoading ? (
                <div className="p-6 flex flex-col items-center justify-center gap-3 text-slate-500">
                    <TbLoader2 className="w-6 h-6 animate-spin text-[var(--brand-button-primary-bg)]" />
                    <span className="text-xs font-medium">
                        Generating questions for you...
                    </span>
                </div>
            ) : error ? (
                <div className="p-4 text-center text-xs text-red-500">{error}</div>
            ) : questions && questions.length > 0 ? (
                <div className="p-2 grid grid-cols-1 gap-1">
                    {questions.map((q, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => onSelect(q)}
                            className="w-full text-left px-4 py-3 rounded-lg hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] text-sm text-slate-700 transition-colors truncate"
                        >
                            {q}
                        </button>
                    ))}
                </div>
            ) : (
                <div className="p-4 text-center text-xs text-slate-400">
                    No suggestions available.
                </div>
            )}
        </div>
    );
};

const ChatFooter = ({
    prompt,
    setPrompt,
    micState,
    startMic,
    pauseMic,
    resumeMic,
    finishMic,
    micError,
    inputRef,
    onSubmit,
    handlePromptChange,
    onToggleSuggestions,
    suggestionsOpen,
    suggestionsLoading,
    suggestionsError,
    suggestionsList,
    onToggleSaved,
}) => (
    <div className="shrink-0 bg-slate-50/50 px-4 pb-4 pt-2 relative">
        <form
            onSubmit={onSubmit}
            className="w-full min-w-[20rem] max-w-3xl mx-auto relative"
        >
            {suggestionsOpen && (
                <SuggestionsTray
                    isLoading={suggestionsLoading}
                    error={suggestionsError}
                    questions={suggestionsList}
                    onClose={onToggleSuggestions}
                    onSelect={(q) => {
                        setPrompt(q);
                        onToggleSuggestions();
                    }}
                />
            )}

            <div className="relative w-full rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50 transition-shadow focus-within:shadow-xl focus-within:border-[var(--brand-button-primary-bg)] flex flex-col overflow-hidden z-10">
                <input
                    ref={inputRef}
                    value={prompt}
                    onChange={handlePromptChange}
                    placeholder="Ask anything..."
                    className="w-full bg-white outline-none pl-5 pr-5 pt-4 pb-4 text-[11px] 2xl:text-sm text-slate-800 placeholder:text-slate-400"
                    autoComplete="off"
                />
                <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-t border-slate-200">
                    <div className="flex items-center gap-4">
                        {micState === "idle" ? (
                            <button
                                type="button"
                                onClick={startMic}
                                className="group flex items-center gap-1.5 text-slate-500 hover:text-[var(--brand-button-primary-bg)] transition-colors"
                            >
                                <TbMicrophone className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                <span className="text-[11px] 2xl:text-sm font-medium">
                                    Voice Message
                                </span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2 animate-in fade-in zoom-in duration-200">
                                {micState === "starting" && (
                                    <TbLoader2 className="w-4 h-4 2xl:w-5 2xl:h-5 text-slate-500 animate-spin" />
                                )}
                                {(micState === "listening" || micState === "paused") && (
                                    <>
                                        {micState === "listening" ? (
                                            <button
                                                type="button"
                                                onClick={pauseMic}
                                                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors"
                                                title="Pause"
                                            >
                                                <TbPlayerPause className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={resumeMic}
                                                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors"
                                                title="Resume"
                                            >
                                                <TbPlayerPlay className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={finishMic}
                                            className="p-1.5 rounded-lg bg-[var(--brand-button-primary-bg)] text-white hover:opacity-90 shadow-sm transition-all"
                                            title="Finish"
                                        >
                                            <TbCheck className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                        {micState === "idle" && (
                            <button
                                type="button"
                                onClick={onToggleSuggestions}
                                className={`group flex items-center gap-1.5 transition-colors ${suggestionsOpen
                                    ? "text-[var(--brand-button-primary-bg)]"
                                    : "text-slate-500 hover:text-[var(--brand-button-primary-bg)]"
                                    }`}
                            >
                                <TbBookmarks className="w-4 h-4 2xl:w-5 2xl:h-5" />
                                <span className="text-[11px] 2xl:text-sm font-medium">
                                    Suggested Questions
                                </span>
                            </button>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={!prompt.trim()}
                        className={`p-2 rounded-xl flex items-center justify-center transition-all duration-200 ${prompt.trim()
                            ? "bg-[var(--brand-button-primary-bg)] hover:opacity-90 text-white shadow-md transform hover:scale-105"
                            : "bg-slate-200 text-slate-400 cursor-not-allowed"
                            }`}
                        title="Send"
                    >
                        <RiSendPlaneFill className="w-4 h-4 2xl:w-5 2xl:h-5" />
                    </button>
                </div>
            </div>
            {micError && (
                <div className="mt-2 text-center text-xs text-red-500 font-medium">
                    {micError}
                </div>
            )}
        </form>
    </div>
);

// ----------------------------------------------------------------------
// ✅ MAIN COMPONENT: AiChatPanel
// ----------------------------------------------------------------------

export default function AiChatPanel({ dashboardId, token, children }) {
    const featureObject = useContext(FeatureContext);

    const [isAiEnabled, setIsAiEnabled] = useState(null);
    const [aiOpen, setAiOpen] = useState(false);
    const [aiFullscreen, setAiFullscreen] = useState(false);

    // ✅ Asset State
    const [assetId, setAssetId] = useState("");
    const [assetInfo, setAssetInfo] = useState(null);

    // ✅ Data/Suggestions State
    const [recommendations, setRecommendations] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

    // UI States
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const [savedOpen, setSavedOpen] = useState(false);
    const [dataPreviewOpen, setDataPreviewOpen] = useState(false);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);

    // Chat States
    const [prompt, setPrompt] = useState("");
    const [messages, setMessages] = useState([]);
    const [micState, setMicState] = useState("idle");
    const [micError, setMicError] = useState("");

    const recognitionRef = useRef(null);
    const micStartTimerRef = useRef(null);
    const inputRef = useRef(null);

    const dockWidthClass = "w-[30rem] 2xl:w-[35rem]";
    // We use this logic for the container transition
    const panelWidthClass = aiFullscreen ? "w-full" : dockWidthClass;

    // Scroll Fix
    useLayoutEffect(() => {
        if (aiOpen && inputRef.current) {
            inputRef.current.scrollLeft = 0;
            requestAnimationFrame(() => {
                if (inputRef.current) inputRef.current.scrollLeft = 0;
            });
        }
    }, [aiOpen]);

    // 1️⃣ Fetch Asset Info
    useEffect(() => {
        if (!dashboardId) return;
        const fetchAssetInfo = async () => {
            try {
                const { data } = await axios.get(
                    `${baseURL}/dashboard-asset-info/${dashboardId}`,
                    {
                        headers: { accessToken: token },
                    }
                );
                setAssetInfo(data);
                setAssetId(data.assetId);
            } catch (err) {
                console.warn("Asset info lookup failed:", err);
            }
        };
        fetchAssetInfo();
    }, [dashboardId, token]);

    // 2️⃣ Fetch Details (Suggestions)
    const fetchAssetDetails = useCallback(async () => {
        if (!assetId || recommendations) return;

        setDetailsLoading(true);
        setDetailsError("");

        try {
            let adminId;
            try {
                const decoded = jwt_decode(token);
                adminId = decoded?.adminId;
            } catch (e) {
                console.error("Token decode failed", e);
            }

            const { data } = await axios.get(
                `${baseURL}/v1/ai/api/recommended-questions/${assetId}`,
                {
                    headers: { accessToken: token },
                    params: {
                        userDetails: JSON.stringify({ adminId }),
                        dashboardId: dashboardId,
                    },
                }
            );

            const suggestedQuestions =
                data.suggestedQuestions || data.recommended_questions || [];

            let sample = data.data_sample || [];
            let normalizedSamples = {};

            if (sample && !Array.isArray(sample)) {
                normalizedSamples = { ...sample };
            } else if (Array.isArray(sample) && sample.length > 0) {
                const tableNames = Object.keys(data.table_info || {});
                const firstTable = tableNames.length > 0 ? tableNames[0] : "Data_Preview";
                normalizedSamples[firstTable] = sample;
            }

            setRecommendations({
                suggestedQuestions,
                data_sample: normalizedSamples,
                table_info: data.table_info || {},
            });
        } catch (e) {
            console.error("Error fetching recommended questions:", e);
            setDetailsError("Unable to load suggestions.");
        } finally {
            setDetailsLoading(false);
        }
    }, [assetId, dashboardId, token, recommendations]);

    // --- TOGGLE HANDLERS ---

    const openAiPanel = useCallback(() => setAiOpen(true), []);

    const closeAiPanel = useCallback(() => {
        setAiOpen(false);
        setAiFullscreen(false);
        setIsMenuOpen(false);
        setSavedOpen(false);
        setDataPreviewOpen(false);
        setSuggestionsOpen(false);
    }, []);

    const toggleAiFullscreen = useCallback(() => {
        setAiOpen(true);
        setAiFullscreen((v) => !v);
        setIsMenuOpen(false);
    }, []);

    const toggleSavedQueries = useCallback(() => {
        if (!savedOpen) setDataPreviewOpen(false);
        setSavedOpen((v) => !v);
        setIsMenuOpen(false);
    }, [savedOpen]);

    const closeSavedQueries = useCallback(() => setSavedOpen(false), []);

    const toggleDataPreview = useCallback(() => {
        if (dataPreviewOpen) {
            setDataPreviewOpen(false);
        } else {
            setSavedOpen(false);
            setSuggestionsOpen(false);
            setDataPreviewOpen(true);
            fetchAssetDetails();
        }
        setIsMenuOpen(false);
    }, [dataPreviewOpen, fetchAssetDetails]);

    const closeDataPreview = useCallback(() => setDataPreviewOpen(false), []);

    const handleToggleSuggestions = useCallback(() => {
        if (suggestionsOpen) {
            setSuggestionsOpen(false);
        } else {
            setSuggestionsOpen(true);
            fetchAssetDetails();
        }
    }, [suggestionsOpen, fetchAssetDetails]);

    useEffect(() => {
        if (!isMenuOpen) return;
        const onDocClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, [isMenuOpen]);

    useEffect(() => {
        let alive = true;
        if (!dashboardId) return;
        const fetchAiFlag = async () => {
            try {
                if (!featureObject?.["AI Chat"]) {
                    if (alive) setIsAiEnabled(false);
                    return;
                }
                const resp = await fetch(`${baseURL}/ai-flag/${dashboardId}`, {
                    method: "GET",
                    headers: { accessToken: token },
                });
                if (!alive) return;
                if (!resp.ok) {
                    setIsAiEnabled(false);
                    return;
                }
                const json = await resp.json().catch(() => ({}));
                setIsAiEnabled(Boolean(json?.isAiEnabled));
            } catch (e) {
                if (alive) setIsAiEnabled(false);
            }
        };
        fetchAiFlag();
        return () => {
            alive = false;
        };
    }, [dashboardId, token, featureObject]);

    useEffect(() => {
        if (isAiEnabled === false) closeAiPanel();
    }, [isAiEnabled, closeAiPanel]);

    useEffect(() => {
        return () => {
            if (micStartTimerRef.current) clearTimeout(micStartTimerRef.current);
            try {
                recognitionRef.current?.stop?.();
            } catch { }
            recognitionRef.current = null;
        };
    }, []);

    const startMic = () => { };
    const pauseMic = () => { };
    const resumeMic = () => { };
    const finishMic = () => { };
    const handlePromptChange = (e) => setPrompt(e.target.value);

    // ----------------------------------------------------------------------
    // ✅ CORE API HANDLER (Reusable)
    // ----------------------------------------------------------------------
    const executeAiRequest = useCallback(
        (payload, targetMessageId) => {
            const isExcel =
                assetInfo?.database_type?.toLowerCase() === "excel" ||
                assetInfo?.database_type?.toLowerCase() === "csv";
            const endpoint = isExcel
                ? `${baseURL}/v1/ai/api/ask-question-for-excel/${assetId}`
                : `${baseURL}/v1/ai/api/ask-question/${assetId}`;

            const options = {
                method: isExcel ? "POST" : "GET",
                headers: { "Content-Type": "application/json", accessToken: token },
            };

            let finalUrl = endpoint;
            const params = new URLSearchParams();
            params.append("payload", JSON.stringify(payload));
            finalUrl = `${endpoint}?${params.toString()}`;

            streamResponse(
                finalUrl,
                options,
                // ON EVENT
                (type, data) => {
                    if (type === "progress") {
                        setMessages((prev) =>
                            prev.map((m) =>
                                m.id === targetMessageId
                                    ? {
                                        ...m,
                                        stepInfo: { step: data.step, message: data.message },
                                    }
                                    : m
                            )
                        );
                    }
                },
                // ON ERROR
                (errData) => {
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === targetMessageId
                                ? {
                                    ...m,
                                    loading: false,
                                    status: "error",
                                    errorMsg: errData.message || "Something went wrong",
                                }
                                : m
                        )
                    );
                },
                // ON DONE
                (doneData) => {
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === targetMessageId
                                ? {
                                    ...m,
                                    loading: false,
                                    status: "success",
                                    data: doneData.result,
                                    sql: doneData.query,
                                    platform: doneData.platform,
                                    assetId: doneData.assetIds?.[0],
                                }
                                : m
                        )
                    );
                }
            );
        },
        [assetId, assetInfo, token]
    );

    // ✅ SEND LOGIC WITH STREAMING
    const handleSend = useCallback(() => {
        const text = String(prompt || "").trim();
        if (!text || !assetId) return;

        setSuggestionsOpen(false);
        setPrompt("");

        // 1. Create User Message
        const userMsg = { id: Date.now(), role: "user", text };

        // 2. Create AI Placeholder (Loading State)
        const aiMsgId = Date.now() + 1;
        const aiMsg = {
            id: aiMsgId,
            role: "ai",
            loading: true,
            status: "thinking",
            stepInfo: { step: 1, message: "Initializing..." },
            data: null,
            sql: null,
            errorMsg: null,
        };

        setMessages((prev) => [...prev, userMsg, aiMsg]);

        // Trigger API
        executeAiRequest({ question: text }, aiMsgId);
    }, [prompt, assetId, executeAiRequest]);

    // ----------------------------------------------------------------------
    // ✅ HANDLE SQL EDIT & RE-RUN
    // ----------------------------------------------------------------------
    const handleRunUpdate = useCallback(
        (messageId, newSqlQuery) => {
            // 1. Reset the UI for this specific message to "Thinking" state
            setMessages((prev) =>
                prev.map((m) => {
                    if (m.id === messageId) {
                        return {
                            ...m,
                            loading: true,
                            status: "thinking",
                            stepInfo: {
                                step: 1,
                                message: "Executing updated query...",
                            },
                        };
                    }
                    return m;
                })
            );

            // 2. Trigger API with `queryInput` (Bypasses AI generation)
            executeAiRequest({ queryInput: newSqlQuery }, messageId);
        },
        [executeAiRequest]
    );

    const handleRetry = useCallback(
        (messageId) => console.log("Retry", messageId),
        []
    );

    const onSubmit = useCallback(
        (e) => {
            e.preventDefault();
            handleSend();
        },
        [handleSend]
    );

    // --- UI Helpers ---
    const HeaderIconBtn = ({ onClick, title, children }) => (
        <button
            type="button"
            onClick={onClick}
            title={title}
            className="group flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)] transition-all duration-200 shrink-0"
        >
            {children}
        </button>
    );

    const DropdownItem = ({ onClick, Icon, label }) => (
        <button
            type="button"
            className="w-full flex items-center px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
            onClick={onClick}
        >
            <Icon className="w-4 h-4 mr-3 shrink-0" />
            <span className="text-sm">{label}</span>
        </button>
    );

    const openButton = useMemo(() => {
        if (isAiEnabled === null)
            return (
                <div className="h-9 w-[140px] rounded-md bg-gray-200 animate-pulse" />
            );
        if (!isAiEnabled) return null;
        return (
            <span className="inline-flex">
                <AIInteractButton
                    onClick={() => (aiOpen ? closeAiPanel() : openAiPanel())}
                    text="ASSISTANT"
                />
            </span>
        );
    }, [isAiEnabled, aiOpen, openAiPanel, closeAiPanel]);

    const content =
        typeof children === "function" ? children({ openButton }) : children;

    // ---------------------------------------
    // RENDER - FIXED FOR ISSUE #2 (Re-rendering)
    // ---------------------------------------
    // Instead of conditional rendering inside the container, we change the class of the container.
    // This ensures AiChatConversation doesn't unmount when switching to fullscreen.

    return (
        <div className="flex h-full w-full min-h-0">
            <div className="flex-1 min-w-0 min-h-0">{content}</div>

            <aside
                className={[
                    "h-full border-l border-slate-200 bg-white overflow-hidden",
                    "transition-[width] duration-200 ease-out",
                    aiOpen ? panelWidthClass : "w-0",
                ].join(" ")}
                aria-hidden={!aiOpen}
            >
                {aiOpen && (
                    <div
                        className={`h-full ${panelWidthClass} flex flex-col min-w-0 shrink-0 overflow-x-hidden`}
                    >
                        {/* Sticky Header */}
                        <div className="sticky top-0 z-10 h-[4.2rem] px-4 border-b border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
                            <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-800 truncate">
                                    AI Assistant
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                    Ask questions, run queries, preview data
                                </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                                <HeaderIconBtn
                                    onClick={toggleAiFullscreen}
                                    title={aiFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                                >
                                    <AiOutlineFullscreen className="w-4 h-4" />
                                </HeaderIconBtn>
                                <HeaderIconBtn onClick={closeAiPanel} title="Close">
                                    <RxCross2 className="w-4 h-4" />
                                </HeaderIconBtn>
                                <div className="relative" ref={menuRef}>
                                    <button
                                        onClick={() => setIsMenuOpen((o) => !o)}
                                        className="py-[9px] px-2 border rounded-lg text-gray-500 hover:bg-gray-100"
                                    >
                                        <TbDotsVertical
                                            className={`w-4 h-4 transition-transform duration-200 ${isMenuOpen ? "rotate-90" : ""
                                                }`}
                                        />
                                    </button>
                                    {isMenuOpen && (
                                        <div className="absolute right-0 mt-1 w-56 bg-white border border-gray-200 rounded-md shadow-lg z-20">
                                            <div className="py-1">
                                                <DropdownItem
                                                    Icon={TbPlus}
                                                    label="New Chat"
                                                    onClick={() => setMessages([])}
                                                />
                                                <DropdownItem
                                                    Icon={TbDatabase}
                                                    label="Data Preview"
                                                    onClick={toggleDataPreview}
                                                />
                                                <DropdownItem
                                                    Icon={TbBookmarks}
                                                    label="Saved Queries"
                                                    onClick={toggleSavedQueries}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* BODY AREA - SINGLE INSTANCE WITH CONDITIONAL STYLING */}
                        <div className="flex-1 min-h-0 flex overflow-hidden relative">
                            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                                <AiChatConversation
                                    messages={messages}
                                    onPickSuggestion={(q) => setPrompt(q)}
                                    isDocked={!aiFullscreen}
                                    onThinkingComplete={() => { }}
                                    onRetry={handleRetry}
                                    onRunUpdate={handleRunUpdate}
                                    // ... props
                                />
                                <ChatFooter
                                    prompt={prompt}
                                    setPrompt={setPrompt}
                                    micState={micState}
                                    startMic={startMic}
                                    pauseMic={pauseMic}
                                    resumeMic={resumeMic}
                                    finishMic={finishMic}
                                    micError={micError}
                                    inputRef={inputRef}
                                    onSubmit={onSubmit}
                                    handlePromptChange={handlePromptChange}
                                    onToggleSuggestions={handleToggleSuggestions}
                                    suggestionsOpen={suggestionsOpen}
                                    suggestionsLoading={detailsLoading}
                                    suggestionsError={detailsError}
                                    suggestionsList={recommendations?.suggestedQuestions}
                                    onToggleSaved={toggleSavedQueries}
                                />
                            </div>

                            {/* Sidebar/Drawer for Saved Queries & Data Preview */}
                            <aside
                                className={`absolute inset-y-0 right-0 h-full border-l border-slate-200 bg-white overflow-hidden transition-[width,transform] duration-200 ease-out z-20 ${savedOpen || dataPreviewOpen ? dockWidthClass : "w-0"
                                    } ${aiFullscreen
                                        ? ""
                                        : savedOpen || dataPreviewOpen
                                            ? "translate-x-0"
                                            : "translate-x-full"
                                    }`}
                            >
                                {savedOpen && (
                                    <SavedQueriesInner onClose={closeSavedQueries} />
                                )}
                                {dataPreviewOpen && (
                                    <DataPreviewInner
                                        onClose={closeDataPreview}
                                        isLoading={detailsLoading}
                                        data={recommendations?.data_sample}
                                        error={detailsError}
                                    />
                                )}
                            </aside>
                        </div>
                    </div>
                )}
            </aside>
        </div>
    );
}