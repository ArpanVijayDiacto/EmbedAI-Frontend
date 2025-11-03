/* ─────────────────────────────────────────────────────────── */
/* ViewDashboard.jsx – COMPLETE function  (all lines included) */
/* ─────────────────────────────────────────────────────────── */

import React, { useEffect, useState, useRef, useContext } from "react";
import { useParams } from "react-router-dom";
import { baseURL } from "../../constants";
import { useCookies } from "react-cookie";
import { Resizable } from "re-resizable";
import jwt_decode from "jwt-decode";
import axios from "axios";
import { PowerBIEmbed } from "powerbi-client-react";
import { models } from "powerbi-client";
import LoaderDashboard from "../../utils/LoaderDashboard";
import "../../utils/LoaderDashboard.css";
import "./ViewDashboard.css";
import Profile from "../../assets/man.png";
import Robot from "../../assets/robot.png";
import { LuSend } from "react-icons/lu";

import { useNavigate } from "react-router-dom";

import {
  FiMinus,
  FiPlus,
  FiChevronDown,
  FiChevronUp,
  FiMaximize2,
  FiMinimize2,
  FiChevronLeft,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";

import { FiRefreshCw, FiEdit2, FiCheck, FiX } from "react-icons/fi";
import { MdOutlineHistory } from "react-icons/md";
import { TbCornerRightDown, TbCornerRightUp } from "react-icons/tb";
import { TfiArrowsHorizontal } from "react-icons/tfi";
import { IoIosExpand } from "react-icons/io";
import { AiOutlineClose } from "react-icons/ai";
import { BiCross, BiPencil } from "react-icons/bi";
import { TbMicrophone } from "react-icons/tb";
import { TbMicrophoneOff } from "react-icons/tb";
import VisualizationComponent from "./VisualizationComponent";
import { Tooltip } from "@mui/material";
// import { IconInfoCircle, IconX } from "@tabler/icons-react";
import {
  IconInfoCircle,
  IconX,
  IconPlayerStop,
  IconArrowLeft,
} from "@tabler/icons-react";

import { useTheme } from "../../ThemeContext.jsx";
import { IoChevronBack } from "react-icons/io5";
import { FeatureContext } from "../../context/FeatureContext.jsx";

/* ─────────────────────────────────────────────────────────── */

// --- Local, memoized chat input so typing doesn't re-render the whole panel ---

const ChatInput = React.memo(function ChatInput({
  onSend,
  disabled,
  isListening,
  onStartVoice,
  onStopVoice,
}) {
  const [value, setValue] = React.useState("");
  const inputRef = React.useRef(null);

  const submit = React.useCallback(
    (e) => {
      e.preventDefault();
      const v = value.trim();
      if (!v) return;
      onSend(e, v);
      setValue("");
      inputRef.current?.focus();
    },
    [value, onSend]
  );

  return (
    <form
      onSubmit={submit}
      className="flex items-center bg-gray-100 rounded-md px-4 py-2"
    >
      <input
        ref={inputRef}
        type="text"
        className="flex-grow py-1 bg-transparent focus:outline-none text-sm text-gray-800"
        placeholder="Type your question"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
      />

      {isListening ? (
        <button
          type="button"
          onClick={onStopVoice}
          className="mx-1 p-2 bg-red-500 text-white rounded-full animate-pulse"
          disabled={disabled}
          title="Stop voice"
        >
          <TbMicrophoneOff size={18} />
        </button>
      ) : (
        <button
          type="button"
          onClick={onStartVoice}
          className="text-gray-500 mx-1 p-2 rounded-full hover:bg-gray-200 transition-colors duration-200"
          disabled={disabled}
          title="Start voice"
        >
          <TbMicrophone size={18} />
        </button>
      )}

      <button
        type="submit"
        className="p-2 rounded-full text-white ml-1 bg-gradient-app btn-with-hover-effect"
        disabled={disabled}
        title="Send"
      >
        <LuSend className="w-5 h-5" />
      </button>
    </form>
  );
});

const ViewDashboard = () => {
  /* ---------------- top‑level state ---------------- */
  const { selectedColor } = useTheme();
  const [cookies] = useCookies(["auth"]);
  const token = localStorage.getItem("auth");
  const decoded = token ? jwt_decode(token) : null;

  const role = decoded?.role;

  const { id, dashboardPlatform } = useParams();
  const [assetId, setAssetId] = useState("");
  const [platform, setPlatform] = useState("");

  const navigate = useNavigate();

  const [loadingDashboard, setLoadingDashboard] = useState(false);
  // const [chartsLoading, setChartsLoading] = useState(false);

  const [chartLoadingId, setChartLoadingId] = useState(null);
  /* chat */
  const [messages, setMessages] = useState([
    {
      role: "ai",
      content: "Hello, I'm your AI assistant. How can I help you today?",
    },
  ]);

  console.log("messages:", messages);
  const [inputValue, setInputValue] = useState("");
  const [aiIsThinking, setAiIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  /* suggested Qs */
  const [suggestedQuestions, setSuggestedQuestions] = useState([]);
  const [suggestedLoading, setSuggestedLoading] = useState(false);
  const [suggestionsCollapsed, setSuggestionsCollapsed] = useState(true);
  const [tableInfoModalOpen, setTableInfoModalOpen] = useState(false);
  const [tableInfo, setTableInfo] = useState(null);
  const [activeTable, setActiveTable] = useState(null);
  const [allDataSamples, setAllDataSamples] = useState({}); // Store all table data
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);

  // Add a new state to track if a question has been asked
  const [hasAskedQuestion, setHasAskedQuestion] = useState(false);
  const [message, setMessage] = useState("");
  const [dashboardName, setDashboardName] = useState("");

  /* refs */
  const aiWrapperRef = useRef(null);
  const aiPanelRef = useRef(null);
  const iframeRef = useRef(null);
  const powerBIRef = useRef(null);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const baselineTextRef = useRef("");
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const eventSourceRef = useRef(null);
  // Sticky horizontal scrollbar refs
  const tableScrollRef = useRef(null); // REAL scroll container around the table
  const hProxyRef = useRef(null); // sticky proxy scrollbar (always visible)
  const hProxyInnerRef = useRef(null); // inner element that mirrors table scrollWidth

  /* misc ui */
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showHistory, setShowHistory] = useState(false);
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);
  const [dataSample, setDataSample] = useState([]);

  const [panel, setPanel] = useState(() => {
    const isSmall = window.innerWidth <= 768; // ← tweak breakpoint if needed
    return {
      isOpen: false,
      isMaximized: false,
      isMinimized: false,
      last: {
        width: 720,
        height: isSmall ? 600 : 620,
        bottom: 25,
        right: 40,
      },
    };
  });

  /* height of the header so the “minimized” view shows only that bar */
  const HEADER_HEIGHT = 56; // px

  /* power BI / tableau */
  const [powerBiAccessToken, setPowerBiAccessToken] = useState("");
  const [powerBiEmbedUrl, setpowerBiEmbedUrl] = useState("");
  const [powerBiReportId, setPowerBiReportId] = useState("");
  const [embedLink, setEmbedLink] = useState("");
  const [embedToken, setEmbedToken] = useState(null);

  /* chat‑history  search */
  const [chatHistory, setChatHistory] = useState([]);
  const [isAiEnabled, setIsAiEnabled] = useState(null); // null = loading

  // tracks controllers for all in-flight ask/insight/chart requests
  const askControllersRef = useRef([]);
  // the current "AI is thinking..." message id so we can mutate it on pause
  const currentThinkingIdRef = useRef(null);

  // // optional: if you want to show "Command terminated" vs "Paused"
  // const [wasTerminated, setWasTerminated] = useState(false);

  // track if user pressed Stop (ref to avoid stale closures)
  const wasTerminatedRef = useRef(false);

  const [savingByMessage, setSavingByMessage] = useState({});
  const [savedByMessage, setSavedByMessage] = useState({});

  const registerController = (ctrl) => {
    askControllersRef.current.push(ctrl);
  };

  const deregisterController = (ctrl) => {
    askControllersRef.current = askControllersRef.current.filter(
      (c) => c !== ctrl
    );
  };
  const clearControllers = () => {
    askControllersRef.current.forEach((c) => {
      try {
        c.abort();
      } catch {}
    });
    askControllersRef.current = [];
  };

  const savedQueriesSet = React.useMemo(
    () => new Set(chatHistory.map((h) => h.query)),
    [chatHistory]
  );

  const addHistoryItem = React.useCallback(
    (item) => setChatHistory((prev) => [item, ...prev]),
    []
  );
  const [historySearch, setHistorySearch] = useState("");

  /* ── helper to fetch chat history ── */
  const getChatHistory = async (assetId) => {
    // don’t call the backend without a filter (it would 400)
    if (assetId == null) return;

    try {
      const params = { userId: decoded?.adminId };
      if (assetId != null && assetId !== "") params.assetId = assetId;

      const { data } = await axios.get(`${baseURL}/getChatHistory`, { params });
      setChatHistory(data.rows || []);
    } catch (err) {
      console.error("Error fetching chat history:", err);
    }
  };

  const featureObject = useContext(FeatureContext);

  useEffect(() => {
    if (!id) return; // safety

    const fetchDashboardName = async () => {
      try {
        const { data } = await axios.get(`${baseURL}/getDashboardName`, {
          params: { dashboardId: id },
        });
        setDashboardName(data[0].dashboardName || "");
        console.log("Fetched dashboard name:", data);
      } catch (err) {
        console.error("Error fetching dashboard name:", err);
      }
    };
    fetchDashboardName();
  }, [id]);

  useEffect(() => {
    if (!id) return; // safety

    const fetchAssetId = async () => {
      try {
        const { data } = await axios.get(
          `${baseURL}/dashboard-asset-info/${id}`
        );
        setAssetId(data.assetId);
        setPlatform(data.assetPlatform);
      } catch (err) {
        console.warn("Asset-info lookup failed, defaulting to Snowflake");
      }
    };

    fetchAssetId();
  }, [id]);

  useEffect(() => {
    if (!id) return; // safety

    const fetchAiFlag = async () => {
      try {
        const resp = await fetch(`${baseURL}/ai-flag/${id}`, {
          method: "GET",
          headers: { accessToken: token },
        });
        if (!resp.ok) throw new Error(await resp.text());

        const { isAiEnabled } = await resp.json(); // 0 or 1
        setIsAiEnabled(Boolean(isAiEnabled)); // true | false
      } catch (e) {
        console.error("AI-flag check failed:", e.message);
        setIsAiEnabled(false); // hide AI if error
      }
    };
    if (featureObject["AI Chat"]) {
      fetchAiFlag();
    } else {
      setIsAiEnabled(false);
    }
  }, [id, token]);

  useEffect(() => {
    if (!id) return;
    if (showHistory) {
      // fetch for this dashboard when drawer opens
      getChatHistory(assetId);
    }
  }, [showHistory, id]);

  /* memo‑ised filtered list */
  const filteredHistory = React.useMemo(
    () =>
      chatHistory.filter((h) =>
        h.title?.toLowerCase().includes(historySearch.toLowerCase())
      ),
    [chatHistory, historySearch]
  );

  const deleteChat = async (historyId) => {
    try {
      await axios.delete(`${baseURL}/chatHistory/${historyId}`, {
        data: { userId: decoded?.adminId },
      });
      /* remove locally */
      setChatHistory((prev) => prev.filter((h) => h.id !== historyId));
    } catch (err) {
      console.error("Error deleting chat:", err);
    }
  };

  useEffect(() => {
    if (!tableInfoModalOpen) return;

    const tableEl = tableScrollRef.current;
    const proxyEl = hProxyRef.current;
    const innerEl = hProxyInnerRef.current;
    if (!tableEl || !proxyEl || !innerEl) return;

    const syncWidth = () => {
      // mirror the table’s horizontal scrollable width
      innerEl.style.width = tableEl.scrollWidth + "px";
    };
    syncWidth();

    // keep in sync if columns/size change
    const ro = new ResizeObserver(syncWidth);
    ro.observe(tableEl);

    const onProxyScroll = () => {
      tableEl.scrollLeft = proxyEl.scrollLeft;
    };
    const onTableScroll = () => {
      proxyEl.scrollLeft = tableEl.scrollLeft;
    };

    proxyEl.addEventListener("scroll", onProxyScroll, { passive: true });
    tableEl.addEventListener("scroll", onTableScroll, { passive: true });

    return () => {
      ro.disconnect();
      proxyEl.removeEventListener("scroll", onProxyScroll);
      tableEl.removeEventListener("scroll", onTableScroll);
    };
  }, [tableInfoModalOpen, dataSample]);

  /* -------- helper: style derived from panel state -------- */
  const transition = "all .28s cubic-bezier(.25,1,.5,1)";
  const styleFromState = () => {
    if (!panel.isOpen) return {};
    if (panel.isMaximized) {
      return {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 50,
        transition,
      };
    }
    if (panel.isMinimized) {
      return {
        position: "fixed",
        bottom: 20,
        right: 20,
        width: panel.last.width, // keeps full header width
        height: HEADER_HEIGHT, // header only
        zIndex: 45,
        transition,
      };
    }
    // const { width, height, bottom, right } = panel.last;
    // const { top, left } = toTopLeft({ bottom, right, width, height });
    const { width, height, bottom, right } = panel.last;
    return {
      position: "fixed",
      // top,
      // left,
      bottom,
      right,
      width,
      height,
      zIndex: 45,
      transition,
    };
  };

  const handleStopThinking = () => {
    const eventSource = eventSourceRef.current;
    wasTerminatedRef.current = true;
    clearControllers();
    setAiIsThinking(false);
    setChartLoadingId(null);

    const thinkingId = currentThinkingIdRef.current;
    if (!thinkingId) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === thinkingId
          ? { ...m, content: "⏹ Stopped", thinking: false }
          : m
      )
    );
    currentThinkingIdRef.current = null;
    if (eventSource) {
      eventSource.onmessage = null;
      eventSource.onerror = null;
      eventSource.close();
    }
  };

  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  //  Speech-to-Text Functionality with Auto-Pause & Cumulative Input
  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  const handleVoiceInput = () => {
    if (
      !("SpeechRecognition" in window) &&
      !("webkitSpeechRecognition" in window)
    ) {
      console.log("Speech recognition is not supported in your browser.");
      return;
    }
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true; // keep recognition running
    recognition.interimResults = true; // show interim results
    recognition.lang = "en-US";
    recognitionRef.current = recognition;

    // Save the existing message so we can append new text
    baselineTextRef.current = message;
    setIsListening(true);
    recognition.start();

    // Clear any existing timer
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

    recognition.onresult = (event) => {
      let newFinal = "";
      let newInterim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          newFinal += event.results[i][0].transcript;
        } else {
          newInterim += event.results[i][0].transcript;
        }
      }
      // Update baseline with final results
      if (newFinal) {
        baselineTextRef.current += newFinal;
      }
      // Set the input to the cumulative baseline plus any interim text
      setMessage(baselineTextRef.current + newInterim);

      // Update inputValue as well to reflect in the input box
      setInputValue(baselineTextRef.current + newInterim); // Add this line

      // Reset timer on every result
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
      }, 3000); // 3 seconds of silence stops recognition
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event);
      console.log("Speech recognition error: " + event.error);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
    };
  };
  const handleStopVoiceInput = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false); // Stop listening state properly when the user stops speaking
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  /* --------------- effects --------------- */

  /* outside-click closes panel */
  useEffect(() => {
    const handleOutside = (e) => {
      /* panel is shut → skip */
      if (!panel.isOpen) return;

      /* ✅ Modal open → don't auto-close the panel */
      if (tableInfoModalOpen) return;

      /* click landed inside panel wrapper → ignore */
      if (aiWrapperRef.current?.contains(e.target)) return;

      /* walk the event path and bail if it touches any MUI DataGrid / pop-over */
      const path = e.composedPath ? e.composedPath() : []; // Safari safe-guard
      const ignore = path.some(
        (el) =>
          el?.classList?.contains?.("MuiDataGrid-root") || // grid body
          el?.classList?.contains?.("MuiPopover-root") || // column/filter pop-over
          el?.classList?.contains?.("MuiPopper-root") || // generic poppers
          el?.getAttribute?.("role") === "menu" // MUI menus
      );
      if (ignore) return;

      /* genuine outside click → close the panel */
      setPanel((p) => ({
        ...p,
        isOpen: false,
        isMaximized: false,
        isMinimized: false,
      }));
    };

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [panel.isOpen, tableInfoModalOpen]);

  /* zoom transforms */
  useEffect(() => {
    let el = null;
    if (dashboardPlatform === "0") el = iframeRef.current;
    else if (dashboardPlatform === "1")
      el = powerBIRef.current?.querySelector("iframe");
    else if (dashboardPlatform === "2")
      el = document.getElementById("tableauViz");
    if (el) {
      el.style.transform = `scale(${zoomLevel})`;
      el.style.transformOrigin = "0 0";
      el.style.width = `${100 / zoomLevel}%`;
      el.style.height = `${100 / zoomLevel}%`;
    }
  }, [zoomLevel, dashboardPlatform]);

  /* chat autoscroll */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* --------------- dashboard embed helpers --------------- */
  useEffect(() => {
    if (dashboardPlatform == 0) {
      getDomoiFrame();
    } else if (dashboardPlatform == 1) {
      getPowerBiToken();
    } else if (dashboardPlatform == 2) {
      getTableauToken();
    }
  }, [id, dashboardPlatform]);

  const getDomoiFrame = async () => {
    try {
      setMessages([
        {
          role: "ai",
          content: "Hello, I'm your AI assistant. How can I help you today?",
        },
      ]);
      setLoadingDashboard(true);

      const res = await fetch(`${baseURL}/domo/dashboard/${id}`, {
        method: "GET",
        headers: { accessToken: token },
      });

      setLoadingDashboard(false);

      const blob = await res.blob();
      const urlObject = URL.createObjectURL(blob);
      if (iframeRef.current) {
        iframeRef.current.setAttribute("src", urlObject);
      }
      if (decoded) {
        const eventPayload = {
          eventType: "View Dashboard",
          dashboardId: id,
          userId: decoded.adminId,
          organisationId: decoded.organisationId,
        };
        console.log("Logging event payload:", eventPayload);
        await axios.post(`${baseURL}/logEvent`, eventPayload);
      }
    } catch (error) {
      setLoadingDashboard(false);
      console.error("Error fetching Domo dashboard:", error);
    }
  };

  const getPowerBiToken = async () => {
    try {
      setMessages([
        {
          role: "ai",
          content: "Hello, I'm your AI assistant. How can I help you today?",
        },
      ]);

      const res = await axios.get(`${baseURL}/getEmbedToken/${id}`);
      setPowerBiAccessToken(res.data.accessToken);
      setpowerBiEmbedUrl(res.data.embedUrl[0].embedUrl);
      setPowerBiReportId(res.data.embedUrl[0].reportId);

      // Log the event
      if (decoded) {
        const eventPayload = {
          eventType: "View Dashboard",
          dashboardId: id,
          userId: decoded.adminId,
          organisationId: decoded.organisationId,
        };
        console.log("Logging event payload:", eventPayload);
        await axios.post(`${baseURL}/logEvent`, eventPayload);
      }
    } catch (error) {
      console.error("Error fetching Power BI token:", error);
    }
  };

  const getTableauToken = async () => {
    try {
      setMessages([
        {
          role: "ai",
          content: "Hello, I'm your AI assistant. How can I help you today?",
        },
      ]);

      const res = await axios.get(`${baseURL}/getTableauToken/${id}`);
      setEmbedToken(res.data.token);
      setEmbedLink(res.data.embedLink);

      // Log the event
      if (decoded) {
        const eventPayload = {
          eventType: "View Dashboard",
          dashboardId: id,
          userId: decoded.adminId,
          organisationId: decoded.organisationId,
        };
        console.log("Logging event payload:", eventPayload);
        await axios.post(`${baseURL}/logEvent`, eventPayload);
      }
    } catch (error) {
      console.error("Error fetching Tableau token:", error);
    }
  };

  /* helper – turn a DOMRect into our “bottom/right” record */
  const toBottomRight = (rect) => ({
    bottom: window.innerHeight - rect.bottom,
    right: window.innerWidth - rect.right,
  });

  /* --------------- zoom / fullscreen helpers --------------- */
  const zoomIn = () => setZoomLevel((z) => Math.min(z + 0.1, 2));
  const zoomOut = () => setZoomLevel((z) => Math.max(z - 0.1, 0.5));
  const resetZoom = () => setZoomLevel(1);
  const toggleFullscreen = () => {
    let el = null;
    if (dashboardPlatform === "0") el = iframeRef.current;
    else if (dashboardPlatform === "1")
      el = powerBIRef.current?.querySelector("iframe");
    else if (dashboardPlatform === "2")
      el = document.getElementById("tableauViz");
    if (!el) return;
    if (!document.fullscreenElement)
      el.requestFullscreen().catch(console.error);
    else document.exitFullscreen().catch(console.error);
  };

  /* ---------- panel open / maximize / minimize / close ---------- */
  const openPanel = () => {
    if (!panel.isOpen) fetchSuggestedQuestions();
    setPanel((p) => ({
      ...p,
      isOpen: true,
      isMaximized: false,
      isMinimized: false,
    }));
  };

  const toggleMaximize = () => {
    setPanel((p) => {
      if (!p.isMaximized) {
        /* get DOM element safely whether it's the Resizable instance
           or already a plain div inside re‑resizable                     */
        const domEl =
          aiPanelRef.current?.resizable ?? aiPanelRef.current ?? null;

        const rect = domEl ? domEl.getBoundingClientRect() : null;
        return {
          ...p,
          last: {
            width: rect ? rect.width : p.last.width,
            height: rect ? rect.height : p.last.height,
            ...(rect
              ? toBottomRight(rect)
              : { bottom: p.last.bottom, right: p.last.right }),
          },
          isMaximized: true,
          isMinimized: false,
        };
      }
      return { ...p, isMaximized: false };
    });
  };

  const toggleMinimize = () => {
    setPanel((p) => ({
      ...p,
      isMinimized: !p.isMinimized,
      isMaximized: false,
    }));
  };

  const closePanel = () => {
    setPanel((p) => ({
      ...p,
      isOpen: false,
      isMaximized: false,
      isMinimized: false,
    }));
  };

  /* --------------- chat helpers --------------- */
  // ---- AI result guards ----

  const handleSuggestedClick = (q) => {
    // Directly call sendMessage with the question text
    sendMessage({ preventDefault: () => {} }, q);
  };

  const handleCopyQuestion = (e, q) => {
    e.stopPropagation();
    // Instead of copying, just pre-fill-and-send:
    sendMessage({ preventDefault() {} }, q);
  };

  const toggleSuggestions = () => {
    setSuggestionsCollapsed((prev) => !prev);
  };

  // Add a resetChat function to handle the New Chat button click
  const resetChat = () => {
    setMessages([
      {
        role: "ai",
        content: "Hello, I'm your AI assistant. How can I help you today?",
      },
    ]);
    setSuggestedQuestions([]);
    setInputValue("");
    // Don't reset hasAskedQuestion here as we want the button to remain enabled
  };

  useEffect(() => {
    if (tableInfoModalOpen && dataSample && !Array.isArray(dataSample)) {
      const first = Object.values(dataSample)[0] || [];
      setDataSample(first);
    }
  }, [tableInfoModalOpen]);

  const handleHistoryClick = (e, item) => {
    /* hide drawer and fire the saved question */
    setShowHistory(false);
    sendMessage(e, item.query, item.title); // (query, title)
  };

  const fetchSuggestedQuestions = async () => {
    console.log("Fetching suggested questions for dashboard ID:");
    setSuggestedLoading(true);
    setIsLoadingPrompts(true);

    try {
      /* ❃  Call it */
      const { data } = await axios.get(
        `${baseURL}/v1/ai/api/recommended-questions/${assetId}`,
        {
          userDetails: { adminId: decoded?.adminId },
          dashboardId: id,
          previous: suggestedQuestions,
        }
      );
      console.log("Suggested questions response:", data);
      /* ❹  Normalise output shape */
      const qs = data.suggestedQuestions || data.recommended_questions || [];
      setSuggestedQuestions(qs);

      /* ❺  Handle table_info and data_sample (new additions) */
      setTableInfo(data.table_info || {});

      let sample = data.data_sample || [];
      let allSamples = {};

      /* ──────── 🔧  Store all table data samples ──────── */
      if (sample && !Array.isArray(sample)) {
        // backend is sending { TABLE_NAME: [...] }
        allSamples = { ...sample }; // Store all tables
        setAllDataSamples(allSamples);

        const tableNames = Object.keys(data.table_info || {});
        if (tableNames.length > 0) {
          // Use the first table's data as default
          const firstTableName = tableNames[0];
          if (sample[firstTableName]) {
            sample = sample[firstTableName]; // use the rows of the first table
          } else {
            sample = Object.values(sample)[0] || []; // fallback: first table in object
          }
        } else {
          sample = Object.values(sample)[0] || []; // fallback: first table in object
        }
      } else {
        // If it's already an array, we assume it's for the first table
        const tableNames = Object.keys(data.table_info || {});
        if (tableNames.length > 0) {
          allSamples[tableNames[0]] = sample;
          setAllDataSamples(allSamples);
        }
      }
      /* ─────────────────────────────────────────── */

      setDataSample(sample);

      /* ❻  Set the first table as active tab */
      const tableNames = Object.keys(data.table_info || {});
      if (tableNames.length > 0) {
        setActiveTable(tableNames[0]);
      }
    } catch (err) {
      console.error("Error fetching suggested questions:", err);
      setSuggestedQuestions([]);
      setTableInfo({});
      setDataSample([]);
      setAllDataSamples({});
    } finally {
      setSuggestedLoading(false);
      setIsLoadingPrompts(false);
    }
  };

  /* Add this function to handle tab switching */
  const handleTabSwitch = (tableName) => {
    setActiveTable(tableName);

    // If we have the data for this table already, use it
    if (allDataSamples[tableName]) {
      setDataSample(allDataSamples[tableName]);
    } else {
      // If we don't have the data, set it to empty array
      // You might want to fetch it here if needed
      setDataSample([]);
    }
  };

  /*  ---------------------------------------------------------------
    sendMessage — UPDATED
    --------------------------------------------------------------- */
  // const sendMessage = async (e, query = false, title = "") => {

  //   e.preventDefault();

  //   const q = (title || (typeof query === "string" ? query : "") || "").trim();
  //   const isDirectSQL = typeof query === "object" && typeof query.sql === "string";
  //   if (!q && !isDirectSQL) return;

  //   setHasAskedQuestion(true);

  //   const questionContent = isDirectSQL ? "Edited SQL" : q;

  //   // helpers (scoped here so it's self-contained)
  //   const isEmptyResult = (domoResult) => {
  //     if (!domoResult) return true;
  //     const { columns, rows } = domoResult;
  //     return (
  //       !Array.isArray(columns) ||
  //       !Array.isArray(rows) ||
  //       columns.length === 0 ||
  //       rows.length === 0
  //     );
  //   };
  //   const isSingleCell = (domoResult) => {
  //     if (!domoResult) return false;
  //     const { columns, rows } = domoResult;
  //     return (
  //       Array.isArray(columns) &&
  //       Array.isArray(rows) &&
  //       columns.length === 1 &&
  //       rows.length <= 1
  //     );
  //   };

  //   /* ❶ add user + placeholder bubbles */
  //   // const userMsgId = `user-${Date.now()}`;
  //   // const thinkingMsgId = `ai-${Date.now()}`;
  //   const userMsgId = `user-${Date.now()}`;
  //   const thinkingMsgId = `ai-${Date.now()}`;
  //   // currentThinkingIdRef.current = thinkingMsgId;
  //   // setWasTerminated(false);

  //   currentThinkingIdRef.current = thinkingMsgId;
  //   wasTerminatedRef.current = false;
  //   setMessages((prev) => [
  //     ...prev,
  //     { role: "user", id: userMsgId, content: questionContent },
  //     { role: "ai", id: thinkingMsgId, content: "AI is thinking..." },
  //   ]);
  //   // setInputValue("");
  //   setAiIsThinking(true);

  //   try {
  //     /* Route to correct /ask endpoint */
  //     let endpoint;
  //     if (platform === "Excel")
  //       endpoint = `v1/ai/api/ask-question-for-excel/${assetId}`;
  //     else endpoint = `v1/ai/api/ask-question/${assetId}`;

  //     /* Build payload so only one field is sent */
  //     const payload = {
  //       userDetails: { adminId: decoded?.adminId },
  //       dashboardId: id,
  //     };
  //     // if (typeof query === "string" && query.trim() !== "") {
  //     //   payload.question = query; // edited-run / retry SQL
  //     // } else {
  //     //   payload.question = questionContent; // natural language
  //     // }
  //     if (isDirectSQL) {
  //       payload.queryInput = query.sql;    // ← run SQL directly (backend will execute as user SQL)
  //     } else {
  //       payload.question = questionContent; // ← natural language flow
  //     }
  //     console.log("Sending to /" + endpoint, payload);
  //     // const { data: domoRes } = await axios.post(
  //     //   `${baseURL}/${endpoint}`,
  //     //   payload
  //     // );

  //     const askCtrl = new AbortController();
  //     registerController(askCtrl);
  //     const { data: domoRes } = await axios.post(
  //       `${baseURL}/${endpoint}`,
  //       payload,
  //       { signal: askCtrl.signal }
  //     );

  //     /* Swap placeholder bubble with initial table */
  //     setChartLoadingId(thinkingMsgId);
  //     setMessages((prev) =>
  //       prev.map((msg) =>
  //         msg.id === thinkingMsgId
  //           ? {
  //             role: "ai",
  //             id: thinkingMsgId,
  //             content: "",
  //             data: {
  //               domoResult: domoRes.result,
  //               query: domoRes.query,
  //               question: questionContent,
  //               // ★ NEW: always overwrite empty-state flags
  //               noData: Boolean(domoRes.noData),
  //               backendReason: domoRes.messageKey || null,
  //             },
  //           }
  //           : msg
  //       )
  //     );

  //     // ---- guards ----
  //     const empty = domoRes.noData || isEmptyResult(domoRes.result);
  //     const singleCell = !empty && isSingleCell(domoRes.result);

  //     // If empty → stop here (no insights, no charts)
  //     if (empty) {
  //       setMessages((prev) =>
  //         prev.map((msg) =>
  //           msg.id === thinkingMsgId
  //             ? {
  //               ...msg,
  //               content:
  //                 "No data available. Try a different question or adjust filters.",
  //               data: {
  //                 ...msg.data,
  //                 insights: [],
  //                 chart_types: [],
  //                 chart_type_mappings: [],
  //               },
  //             }
  //             : msg
  //         )
  //       );
  //       return; // ← do not proceed to insights/charts
  //     }

  //     /* Fire INSIGHTS always; CHARTS only if not single-cell */
  //     // const insightsPromise = axios.post(`${baseURL}/getInsights`, {
  //     // userDetails: { adminId: decoded?.adminId },
  //     // dashboardId: id,
  //     // question: questionContent,
  //     // responseData: domoRes.domoResult,
  //     // prompt_tokens: domoRes.prompt_tokens || 0,
  //     // completion_tokens: domoRes.completion_tokens || 0
  //     // });

  //     if (featureObject["AI Flow"]) {
  //       const promises = [];

  //       // Insights
  //       if (featureObject["AI Flow"]["Insights"]) {
  //         const insightsCtrl = new AbortController();
  //         registerController(insightsCtrl);

  //         const insightsPromise = axios
  //           .post(
  //             `${baseURL}/v1/ai/api/getInsights`,
  //             {
  //               userDetails: { adminId: decoded?.adminId },
  //               assetIdArray: domoRes.assetIds || [],
  //               question: questionContent,
  //               responseData: domoRes.result,
  //               platform: domoRes.platform,
  //               prompt_tokens: domoRes.prompt_tokens || 0,
  //               completion_tokens: domoRes.completion_tokens || 0,
  //             },
  //             { signal: insightsCtrl.signal }
  //           )
  //           .then(({ data }) => {
  //             console.log("Insights received:", data);
  //             setMessages((prev) =>
  //               prev.map((msg) =>
  //                 msg.id === thinkingMsgId
  //                   ? {
  //                     ...msg,
  //                     data: {
  //                       ...msg.data,
  //                       insights: data.insights || [],
  //                     },
  //                   }
  //                   : msg
  //               )
  //             );
  //           })
  //           .catch((err) => {
  //             console.error("Insights error:", err);
  //           });

  //         promises.push(insightsPromise);
  //       }

  //       // Charts
  //       if (featureObject["AI Flow"]["Charts"]) {
  //         const chartsPromise = singleCell
  //           ? Promise.resolve({
  //             data: {
  //               chart_types: [],
  //               chart_type_mappings: [],
  //               noVisual: true,
  //               reason: "single_cell",
  //             },
  //           })
  //           : (() => {
  //             const chartsCtrl = new AbortController();
  //             registerController(chartsCtrl);

  //             return axios.post(
  //               `${baseURL}/v1/ai/api/getCharts`,
  //               {
  //                 userDetails: { adminId: decoded?.adminId },
  //                 question: questionContent,
  //                 assetIdArray: domoRes.assetIds || [],
  //                 platform: domoRes.platform,
  //                 responseData: domoRes.result,
  //                 prompt_tokens: domoRes.prompt_tokens || 0,
  //                 completion_tokens: domoRes.completion_tokens || 0,
  //               },
  //               { signal: chartsCtrl.signal }
  //             );
  //           })();

  //         chartsPromise
  //           .then(({ data }) => {
  //             setMessages((prev) =>
  //               prev.map((msg) =>
  //                 msg.id === thinkingMsgId
  //                   ? {
  //                     ...msg,
  //                     data: {
  //                       ...msg.data,
  //                       chart_types: data.noVisual
  //                         ? []
  //                         : data.chart_types || [],
  //                       chart_type_mappings: data.noVisual
  //                         ? []
  //                         : data.chart_type_mappings || [],
  //                     },
  //                   }
  //                   : msg
  //               )
  //             );
  //           })
  //           .catch((err) => {
  //             console.error("Charts error:", err);
  //           });

  //         promises.push(chartsPromise);
  //       }

  //       // ✅ Wait for whichever features exist
  //       if (promises.length > 0) {
  //         await Promise.allSettled(promises);
  //       }
  //     }
  //   } catch (err) {
  //     // If user hit Stop, or interceptor mutated the cancel error, just exit.
  //     if (
  //       wasTerminatedRef.current ||
  //       err?.name === "AbortError" ||
  //       err?.code === "ERR_CANCELED" ||
  //       err?.name === "CanceledError"
  //     ) {
  //       return;
  //     }
  //     console.error(err);
  //     /* convert the placeholder into an “error” bubble carrying the Q */
  //     setMessages((prev) =>
  //       prev.map((msg) =>
  //         msg.id === thinkingMsgId
  //           ? {
  //             role: "error",
  //             id: thinkingMsgId,
  //             // content:
  //             //   err?.response?.data?.message || "Something went wrong.",
  //             // question: questionContent,
  //             content: "Error", // ← title text only (no 500/404 wording)
  //             question: questionContent,           // keep if you want it hidden later
  //             failedQuery: err?.response?.data?.query || "", // ← the SQL we’ll edit/run
  //           }
  //           : msg
  //       )
  //     );
  //   } finally {
  //     // deregisterController(askCtrl);
  //     // clear any leftover controllers and the “thinking” pointer
  //     askControllersRef.current = [];
  //     currentThinkingIdRef.current = null;
  //     setAiIsThinking(false);
  //     setChartLoadingId(null);
  //   }
  // };

  // ---------------------------------------------------------------------
  // refreshMessageWithSQL — UPDATED with empty-data + single-cell guards
  // ---------------------------------------------------------------------

  /* ---------------------------------------------------------------
   sendMessage — UPDATED to handle new messages and refresh existing ones
   --------------------------------------------------------------- */
  const sendMessage = async (
    e,
    query = false,
    title = "",
    messageIdToRefresh = null
  ) => {
    e.preventDefault();

    const q = (title || (typeof query === "string" ? query : "") || "").trim();
    const isDirectSQL =
      typeof query === "object" && typeof query.sql === "string";
    if (!q && !isDirectSQL) return;

    setHasAskedQuestion(true);

    // --- NEW LOGIC: Determine the question text and how to update the UI ---

    // 1. Determine the question text we need to preserve or create.
    let questionForDisplay;
    if (messageIdToRefresh) {
      // When refreshing, find the original question from the message being replaced.
      const target = messages.find((m) => m.id === messageIdToRefresh);
      questionForDisplay = target?.data?.question || target?.question || "";
    } else {
      // For new messages, use the query text or a default like "Edited SQL".
      questionForDisplay = isDirectSQL ? "Edited SQL" : q;
    }

    // helpers (scoped here so it's self-contained)
    const isEmptyResult = (domoResult) => {
      if (!domoResult) return true;
      const { columns, rows } = domoResult;
      return (
        !Array.isArray(columns) ||
        !Array.isArray(rows) ||
        columns.length === 0 ||
        rows.length === 0
      );
    };
    const isSingleCell = (domoResult) => {
      if (!domoResult) return false;
      const { columns, rows } = domoResult;
      return (
        Array.isArray(columns) &&
        Array.isArray(rows) &&
        columns.length === 1 &&
        rows.length <= 1
      );
    };

    /* ❶ Intelligent UI update: Refresh existing bubble OR add new ones */
    const thinkingMsgId = messageIdToRefresh || `ai-${Date.now()}`;
    currentThinkingIdRef.current = thinkingMsgId;
    wasTerminatedRef.current = false;

    if (messageIdToRefresh) {
      // REFRESH case: Find the error bubble and transform it into a loading state.
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageIdToRefresh
            ? {
                ...m, // Keep the ID and other base properties
                role: "ai", // Change role from 'error' back to 'ai'
                thinking: true,
                content: "Analyzing your question...",
                data: null, // Clear out old error-specific fields
              }
            : m
        )
      );
    } else {
      // NEW question case: Add new user and AI bubbles (original behavior).
      const userMsgId = `user-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          id: userMsgId,
          content: questionForDisplay,
        },
        {
          role: "ai",
          id: thinkingMsgId,
          thinking: true,
          content: "AI is thinking...",
        },
      ]);
    }
    setAiIsThinking(true);

    try {
      /* Route to correct /ask endpoint */
      let endpoint;
      if (platform === "Excel")
        endpoint = `v1/ai/api/ask-question-for-excel/${assetId}`;
      else endpoint = `v1/ai/api/ask-question/${assetId}`;
      let previousInteractions = [];
      if (messages.length > 0) {
        console.log(
          messages,
          messages.filter((msg) => msg.role === "ai"),
          messages
            .filter((msg) => msg.role === "ai")
            .map((msg) => {
              console.log(msg);
            })
        );
        previousInteractions = messages
          .filter((msg) => msg.role === "ai" && msg.data)
          .map((msg) => ({
            question: msg.data.question || "",
            query: msg.data.query || "",
          }));
      }
      /* Build payload so only one field is sent */
      const payload = {
        userDetails: { adminId: decoded?.adminId },
        dashboardId: id,
        previousInteractions,
      };
      if (isDirectSQL) {
        payload.queryInput = query.sql; // ← run SQL directly
      } else {
        payload.question = questionForDisplay; // ← natural language flow
      }

      const sseUrl = `${baseURL}/${endpoint}?payload=${JSON.stringify(
        payload
      )}&token=${token}`;
      const eventSource = new EventSource(sseUrl);

      eventSourceRef.current = eventSource; // overwrite with EventSource for aborting
      let aiResponseText = "";
      eventSource.addEventListener("relevance", async function (event) {
        eventSource.close();
        const parsed = JSON.parse(event.data);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === thinkingMsgId
              ? {
                  role: "ai",
                  id: thinkingMsgId,
                  content: parsed.message,
                  thinking: false,
                  data: null,
                }
              : msg
          )
        );
        setChartLoadingId(null);
        setIsLoadingResponse(false);
        currentThinkingIdRef.current = null;
      });
      eventSource.addEventListener("done", async function (event) {
        eventSource.close();
        const parsed = JSON.parse(event.data);

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === thinkingMsgId
              ? {
                  role: "ai",
                  id: thinkingMsgId,
                  content: "",
                  thinking: false,
                  data: {
                    domoResult: parsed.result,
                    query: parsed.query,
                    question: questionForDisplay, // Use the correctly determined question text
                    noData: Boolean(parsed.noData),
                    backendReason: parsed.messageKey || null,
                  },
                }
              : msg
          )
        );

        // ---- guards ----
        const empty = parsed.noData || isEmptyResult(parsed.result);
        const singleCell = !empty && isSingleCell(parsed.result);

        if (empty) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === thinkingMsgId
                ? {
                    ...msg,
                    thinking: false,
                    content:
                      "No data available. Try a different question or adjust filters.",
                    data: {
                      ...msg.data,
                      insights: [],
                      chart_types: [],
                      chart_type_mappings: [],
                    },
                  }
                : msg
            )
          );
          return; // ← do not proceed to insights/charts
        }
        if (featureObject["AI Flow"]) {
          const promises = [];
          if (featureObject["AI Flow"]["Insights"]) {
            const insightsCtrl = new AbortController();
            registerController(insightsCtrl);

            const insightsP = axios.post(`${baseURL}/v1/ai/api/getInsights`, {
              userDetails: { adminId: decoded?.adminId },
              assetIdArray: parsed.assetIds || [],
              question: questionForDisplay, // Use the correctly determined question text
              responseData: parsed.result,
              platform: parsed.platform,
              prompt_tokens: parsed.prompt_tokens || 0,
              completion_tokens: parsed.completion_tokens || 0,
            });
            promises.push(insightsP);
            insightsP
              .then(({ data }) => {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === thinkingMsgId
                      ? {
                          ...msg,
                          data: {
                            ...msg.data,
                            insights: data.insights || [],
                          },
                        }
                      : msg
                  )
                );
              })
              .catch(() => {});
          }
          if (featureObject["AI Flow"]["Charts"]) {
            // swap spinner → base data (and mark this bubble as loading charts)
            // fire insights + charts in parallel (leave as you already had)
            const chartsPromise = singleCell
              ? Promise.resolve({
                  data: {
                    chart_types: [],
                    chart_type_mappings: [],
                    noVisual: true,
                    reason: "single_cell",
                  },
                })
              : (() => {
                  const chartsCtrl = new AbortController();
                  registerController(chartsCtrl);

                  return axios.post(
                    `${baseURL}/v1/ai/api/getCharts`,
                    {
                      userDetails: { adminId: decoded?.adminId },
                      question: questionForDisplay, // Use the correctly determined question text
                      assetIdArray: parsed.assetIds || [],
                      platform: parsed.platform,
                      responseData: parsed.result,
                      prompt_tokens: parsed.prompt_tokens || 0,
                      completion_tokens: parsed.completion_tokens || 0,
                    },
                    { signal: chartsCtrl.signal }
                  );
                })();
            promises.push(chartsPromise);
            chartsPromise
              .then(({ data }) => {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === thinkingMsgId
                      ? {
                          ...msg,
                          data: {
                            ...msg.data,
                            chart_types: data.noVisual
                              ? []
                              : data.chart_types || [],
                            chart_type_mappings: data.noVisual
                              ? []
                              : data.chart_type_mappings || [],
                          },
                        }
                      : msg
                  )
                );
              })
              .catch((err) => {
                console.error("Charts error:", err);
              });
          }
          if (promises.length > 0) {
            await Promise.allSettled(promises);
          }
        }
        setChartLoadingId(null);
        setIsLoadingResponse(false);
        currentThinkingIdRef.current = null;
        eventSourceRef.current = null;
        currentThinkingIdRef.current = null;
        setAiIsThinking(false);
      });
      eventSource.addEventListener("progress", async function (event) {
        console.log("Custom event received:", event.data); // "{message: 'Hello!'}"
        if (!event.data) return;
        const parsed = JSON.parse(event.data);
        try {
          console.log("SSE message:", parsed);
          // ⏳ partial streaming text

          aiResponseText = parsed.message;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === thinkingMsgId ? { ...m, content: aiResponseText } : m
            )
          );
        } catch (err) {
          console.error("SSE parse error:", err);
        }
      });
      eventSource.onerror = (err) => {
        console.error("SSE connection error:", err);
        const actualErrorData = JSON.parse(err?.data);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === thinkingMsgId
              ? {
                  ...m,
                  thinking: false,
                  data: null,
                  role: "error",
                  content: "",
                  errorMsg: actualErrorData
                    ? actualErrorData.message
                    : "Connection lost or failed to stream response.",
                  question: questionForDisplay,
                  failedQuery:
                    payload.queryInput || actualErrorData.query || "",
                }
              : m
          )
        );
        eventSource.close();
        eventSourceRef.current = null;
        setIsLoadingResponse(false);
        setChartLoadingId(null);
        currentThinkingIdRef.current = null;
        setAiIsThinking(false);
      };
    } catch (err) {
      if (
        wasTerminatedRef.current ||
        err?.name === "AbortError" ||
        err?.code === "ERR_CANCELED" ||
        err?.name === "CanceledError"
      ) {
        return;
      }
      console.error(err);
      /* convert the placeholder into an “error” bubble carrying the Q */
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === thinkingMsgId
            ? {
                role: "error",
                id: thinkingMsgId,
                content: "Error",
                question: questionForDisplay, // Use the correctly determined question text
                failedQuery: err?.response?.data?.query || "",
              }
            : msg
        )
      );
      askControllersRef.current = [];
      currentThinkingIdRef.current = null;
      setAiIsThinking(false);
      setChartLoadingId(null);
    }
  };

  const refreshMessageWithSQL = async (messageId, sql) => {
    if (!sql?.trim()) return;

    // helpers (scoped here so it's self-contained)
    const isEmptyResult = (domoResult) => {
      if (!domoResult) return true;
      const { columns, rows } = domoResult;
      return (
        !Array.isArray(columns) ||
        !Array.isArray(rows) ||
        columns.length === 0 ||
        rows.length === 0
      );
    };
    const isSingleCell = (domoResult) => {
      if (!domoResult) return false;
      const { columns, rows } = domoResult;
      return (
        Array.isArray(columns) &&
        Array.isArray(rows) &&
        columns.length === 1 &&
        rows.length <= 1
      );
    };

    // find the existing message (to preserve its question/title)
    const target = messages.find((m) => m.id === messageId);
    if (!target || !target.data) return;

    const questionContent = target.data.question || ""; // keep the same question label

    // put this card into "loading" mode and clear old payload bits
    // ★ IMPORTANT: also clear any stale empty-state flags here
    setChartLoadingId(messageId);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? {
              ...m,
              content: "", // keep it an AI card
              thinking: true,
              data: null,
            }
          : m
      )
    );

    try {
      // Detect platform (same as in sendMessage)
      // let platform;
      // let assetId;
      // try {
      //   const { data } = await axios.get(
      //     `${baseURL}/dashboard-asset-info/${id}`
      //   );
      //   platform = data.assetPlatform;
      //   assetId = data.assetId;
      // } catch {
      //   console.warn("Asset-info lookup failed, defaulting to Snowflake");
      // }

      let endpoint;

      if (platform === "Excel")
        endpoint = `v1/ai/api/ask-question-for-excel/${assetId}`;
      else endpoint = `v1/ai/api/ask-question/${assetId}`;

      // run with SQL (no new user bubble)
      const payload = {
        userDetails: { adminId: decoded?.adminId },
        dashboardId: id,
        queryInput: sql,
      };

      const sseUrl = `${baseURL}/${endpoint}?payload=${JSON.stringify(
        payload
      )}&token=${token}`;
      const eventSource = new EventSource(sseUrl);

      eventSourceRef.current = eventSource; // overwrite with EventSource for aborting
      let aiResponseText = "";

      eventSource.addEventListener("done", async function (event) {
        eventSource.close();
        const parsed = JSON.parse(event.data);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  content: "",
                  thinking: false,
                  data: {
                    ...m.data,
                    domoResult: parsed.result,
                    query: parsed.query,
                    question: questionContent,
                    noData: Boolean(parsed.noData),
                    noVisual: Boolean(parsed.noVisual),
                  },
                }
              : m
          )
        );
        // ---- guards ----
        const empty = parsed.noData || isEmptyResult(parsed.result);
        const singleCell = !empty && isSingleCell(parsed.result);

        if (empty) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === messageId
                ? {
                    ...msg,
                    thinking: false,
                    content:
                      "No data available. Try a different question or adjust filters.",
                    data: {
                      ...msg.data,
                      insights: [],
                      chart_types: [],
                      chart_type_mappings: [],
                    },
                  }
                : msg
            )
          );
          return; // ← do not proceed to insights/charts
        }
        if (featureObject["AI Flow"]) {
          const promises = [];
          if (featureObject["AI Flow"]["Insights"]) {
            const insightsCtrl = new AbortController();
            registerController(insightsCtrl);

            const insightsP = axios.post(`${baseURL}/v1/ai/api/getInsights`, {
              userDetails: { adminId: decoded?.adminId },
              assetIdArray: parsed.assetIds || [],
              question: questionContent, // Use the correctly determined question text
              responseData: parsed.result,
              platform: parsed.platform,
              prompt_tokens: parsed.prompt_tokens || 0,
              completion_tokens: parsed.completion_tokens || 0,
            });
            promises.push(insightsP);
            insightsP
              .then(({ data }) => {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === messageId
                      ? {
                          ...msg,
                          data: {
                            ...msg.data,
                            insights: data.insights || [],
                          },
                        }
                      : msg
                  )
                );
              })
              .catch(() => {});
          }
          if (featureObject["AI Flow"]["Charts"]) {
            // swap spinner → base data (and mark this bubble as loading charts)
            // fire insights + charts in parallel (leave as you already had)
            const chartsPromise = singleCell
              ? Promise.resolve({
                  data: {
                    chart_types: [],
                    chart_type_mappings: [],
                    noVisual: true,
                    reason: "single_cell",
                  },
                })
              : (() => {
                  const chartsCtrl = new AbortController();
                  registerController(chartsCtrl);

                  return axios.post(
                    `${baseURL}/v1/ai/api/getCharts`,
                    {
                      userDetails: { adminId: decoded?.adminId },
                      dashboardId: id,
                      question: questionContent, // Use the correctly determined question text
                      responseData: parsed.result,
                      prompt_tokens: parsed.prompt_tokens || 0,
                      completion_tokens: parsed.completion_tokens || 0,
                    },
                    { signal: chartsCtrl.signal }
                  );
                })();
            promises.push(chartsPromise);
            chartsPromise
              .then(({ data }) => {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === messageId
                      ? {
                          ...msg,
                          data: {
                            ...msg.data,
                            chart_types: data.noVisual
                              ? []
                              : data.chart_types || [],
                            chart_type_mappings: data.noVisual
                              ? []
                              : data.chart_type_mappings || [],
                          },
                        }
                      : msg
                  )
                );
              })
              .catch((err) => {
                console.error("Charts error:", err);
              });
          }
          if (promises.length > 0) {
            await Promise.allSettled(promises);
          }
        }
        setChartLoadingId(null);
        setIsLoadingResponse(false);
        currentThinkingIdRef.current = null;
        eventSourceRef.current = null;
      });
      eventSource.addEventListener("progress", async function (event) {
        console.log("Custom event received:", event.data); // "{message: 'Hello!'}"
        if (!event.data) return;
        const parsed = JSON.parse(event.data);
        try {
          console.log("SSE message:", parsed);
          // ⏳ partial streaming text

          aiResponseText = parsed.message;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId ? { ...m, content: aiResponseText } : m
            )
          );
        } catch (err) {
          console.error("SSE parse error:", err);
        }
      });
      eventSource.onerror = (err) => {
        console.error("SSE connection error:", err);
        const actualErrorData = JSON.parse(err?.data);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  thinking: false,
                  data: null,
                  role: "error",
                  content: "",
                  errorMsg: actualErrorData
                    ? actualErrorData.message
                    : "Connection lost or failed to stream response.",
                  question: questionContent,
                  failedQuery:
                    payload.queryInput || actualErrorData.query || "",
                }
              : m
          )
        );
        eventSource.close();
        eventSourceRef.current = null;
        setIsLoadingResponse(false);
        setChartLoadingId(null);
      };
    } catch (err) {
      console.error(err);
      // turn this very bubble into an error state (preserve original question text)
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? {
                role: "error",
                id: messageId,
                // content:
                //   err?.response?.data?.message || "Something went wrong.",
                // question: target.data?.question || "",
                content: "Error",
                question: target.data?.question || "",
                failedQuery: err?.response?.data?.query || "", // <- keep failed SQL
              }
            : m
        )
      );
      setChartLoadingId(null);
    }
  };

  const handleSaveQuery = async (messageId, dataForCard) => {
    const sql = dataForCard?.query?.trim();
    const title = dataForCard?.question?.trim();

    if (!sql) return; // nothing to save
    if (savingByMessage[messageId]) return; // already saving
    if (savedByMessage[messageId]) return; // already saved locally
    if (savedQueriesSet.has(sql)) {
      // already saved on server
      setSavedByMessage((prev) => ({ ...prev, [messageId]: true }));
      return;
    }

    setSavingByMessage((prev) => ({ ...prev, [messageId]: true }));

    // let assetId = null;
    // try {
    //   const { data } = await axios.get(
    //     `${baseURL}/dashboard-asset-info/${id}`
    //   );
    //   assetId = data.assetId;
    // } catch (err) {
    //   console.warn("Asset-info lookup failed, defaulting to Snowflake");
    // }

    try {
      await axios.post(`${baseURL}/saveQuery`, {
        userDetails: { adminId: decoded?.adminId },
        assetId: assetId,
        question: title,
        query: sql,
      });

      setSavedByMessage((prev) => ({ ...prev, [messageId]: true }));

      // refresh the authoritative, filtered history from the server
      await getChatHistory(assetId);
    } catch (err) {
      console.error("Error saving query:", err);
    } finally {
      setSavingByMessage((prev) => ({ ...prev, [messageId]: false }));
    }
  };

  const onRefreshWithSQL = React.useCallback(
    (messageId, sql) => {
      refreshMessageWithSQL(messageId, sql);
    },
    [refreshMessageWithSQL]
  );

  const onSaveQueryCb = React.useCallback(
    (messageId, data) => {
      handleSaveQuery(messageId, data);
    },
    [handleSaveQuery]
  );

  // directly inside ViewDashboard.jsx (or pull out to ErrorBubble.jsx)
  const ErrorBubble = ({ msg, sendMessage, onRefreshWithSQL }) => {
    const [isEditing, setIsEditing] = React.useState(false);
    // const [draft, setDraft] = React.useState(msg.question);
    const [draft, setDraft] = React.useState(msg.failedQuery || "");

    /* --- helpers --- */
    // const retry = () => sendMessage({ preventDefault() { } }, msg.question); // silent “fake” event

    // const retry = () => {
    //   if ((msg.failedQuery || "").trim()) {
    //     // run the failed SQL as-is
    //     sendMessage({ preventDefault() { } }, { sql: msg.failedQuery });
    //   }
    // };

    // const runEdited = () => {
    //   if (draft.trim()) {
    //     setIsEditing(false);
    //     // sendMessage({ preventDefault() { } }, draft);
    //     // execute the edited SQL directly
    //     sendMessage({ preventDefault() { } }, { sql: draft });
    //   }
    // };

    const retry = () => {
      if ((msg.failedQuery || "").trim()) {
        // Pass the message ID as the 4th argument to trigger a refresh
        sendMessage(
          { preventDefault() {} },
          { sql: msg.failedQuery },
          "",
          msg.id
        );
      }
    };

    const runEdited = () => {
      if (draft.trim()) {
        setIsEditing(false);
        // Pass the message ID as the 4th argument to trigger a refresh
        sendMessage({ preventDefault() {} }, { sql: draft }, "", msg.id);
      }
    };

    return (
      <div className="text-sm text-red-700 flex flex-col space-y-2">
        {/* line 1 – error text */}
        {/* <div className="flex items-start">
          <span className="mr-2">⚠️</span>
          <p>{msg.content}</p>
        </div> */}
        <div className="flex items-start">
          <span className="mr-2">⚠️</span>
          <p>Error</p>
        </div>

        {/* line 2 – failed SQL + actions */}
        <div className="flex items-center bg-red-50 rounded px-2 py-1">
          {!isEditing ? (
            <>
              <div className="flex flex-col items-start bg-red-50 rounded px-3 py-2 w-full">
                <pre className="flex-1 whitespace-pre-wrap break-words mr-3 font-mono text-xs">
                  {msg.errorMsg}
                </pre>
                <pre className="flex-1 whitespace-pre-wrap break-words mr-3 font-mono text-xs">
                  {msg.failedQuery || "No query available to edit."}
                </pre>
                <button
                  title="Retry"
                  onClick={retry}
                  className="p-1 hover:bg-red-100 rounded-full mr-1"
                >
                  <FiRefreshCw className="w-4 h-4" />
                </button>
                <button
                  title="Edit SQL"
                  onClick={() => setIsEditing(true)}
                  className="p-1 hover:bg-red-100 rounded-full"
                >
                  <FiEdit2 className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="flex-1 min-h-[250px] max-h-[350px] resize-y bg-white border border-red-300 rounded px-2 py-1 mr-3 text-gray-800 text-sm leading-snug"
              />

              {/* run */}
              <button
                title="Run"
                onClick={runEdited}
                className="p-1 hover:bg-green-100 rounded-full mr-1"
              >
                <FiCheck className="w-4 h-4 text-green-700" />
              </button>

              {/* cancel edit */}
              <button
                title="Cancel"
                onClick={() => setIsEditing(false)}
                className="p-1 hover:bg-red-100 rounded-full"
              >
                <FiX className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  /* --------------- render --------------- */

  /* width‑based logic for history drawer */
  const panelCurrentWidth = panel.isMaximized
    ? window.innerWidth
    : panel.last.width;
  const isWide = panelCurrentWidth >= window.innerWidth / 2;
  const historyFull = showHistory && !panel.isMaximized && isWide; // case 1
  const historySide = showHistory && panel.isMaximized && isWide; // case 2

  // Role-based navigation for your UI button
  const handleRoleNavigate = () => {
    if (role === 1) {
      navigate("/dashboard/settings/add-assets");
    } else if (role === 2) {
      navigate("/dashboard/user-assets");
    } else {
      // fallback to original route if role is missing/unknown
      navigate("/dashboard/settings/add-assets");
    }
  };

  return (
    <div className="flex flex-col h-full relative ">
      {/* Fixed Top Navigation Bar */}
      {/* Fixed Top Navigation Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0 relative z-40">
        <div className="flex items-center justify-between">
          {/* Left Section */}
          <div className="flex items-center space-x-4">
            <button
              className="flex items-center text-gray-600 hover:text-gray-800"
              onClick={handleRoleNavigate}
              aria-label="Go back"
            >
              <IconArrowLeft size={20} className="mr-1" />
            </button>
            <div className="h-7 w-px bg-gray-300"></div>
            <div className="flex items-center space-x-2 text-gray-600 text-sm">
              <span>
                {dashboardName || (
                  <span className="italic text-gray-400">
                    Loading Dashboard Name
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-3">
            {/* Zoom Controls Group */}
            <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-1">
              <button
                onClick={zoomOut}
                className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all duration-150"
              >
                <FiMinus className="text-gray-600 w-4 h-4" />
              </button>
              <div className="px-3 py-2 text-sm font-medium text-gray-700 min-w-[60px] text-center">
                {Math.round(zoomLevel * 100)}%
              </div>
              <button
                onClick={zoomIn}
                className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all duration-150"
              >
                <FiPlus className="text-gray-600 w-4 h-4" />
              </button>
            </div>

            {/* Action Controls Group */}
            <div className="flex items-center space-x-2">
              <button
                onClick={resetZoom}
                className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all duration-150 group"
                title="Reset Zoom"
              >
                <TfiArrowsHorizontal className="text-gray-600 group-hover:text-gray-800 w-4 h-4" />
              </button>
              <button
                onClick={toggleFullscreen}
                className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all duration-150 group"
                title="Toggle Fullscreen"
              >
                <IoIosExpand className="text-gray-600 group-hover:text-gray-800 w-4 h-4" />
              </button>
            </div>

            {/* AI Panel */}
            <div ref={aiWrapperRef} className="relative">
              {isAiEnabled && (
                <Tooltip title="Beta version" arrow>
                  <button
                    onClick={openPanel}
                    className="
                relative flex items-center space-x-2.5
                bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600
                text-white font-semibold py-2.5 px-4 rounded-lg
                shadow-lg shadow-indigo-500/25
                hover:shadow-xl hover:shadow-indigo-500/30
                hover:-translate-y-0.5
                transition-all duration-200 ease-out
                focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                border border-indigo-500/20
              "
                  >
                    <div className="relative">
                      <img src={Robot} alt="Robot icon" className="w-5 h-5" />
                      <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    </div>
                    <span className="text-sm">AI </span>
                  </button>
                </Tooltip>
              )}

              {panel.isOpen && (
                <Resizable
                  /* no handles while maximised / minimised */
                  enable={
                    panel.isMaximized || panel.isMinimized ? false : undefined
                  }
                  /* controlled size for every mode so css transition can animate */
                  size={
                    panel.isMaximized
                      ? { width: "100%", height: "100%" }
                      : panel.isMinimized
                      ? { width: panel.last.width, height: HEADER_HEIGHT }
                      : { width: panel.last.width, height: panel.last.height }
                  }
                  /* when minimised allow tiny height */
                  minWidth={panel.isMinimized ? 120 : 300}
                  minHeight={panel.isMinimized ? HEADER_HEIGHT : 200}
                  maxWidth="100vw"
                  maxHeight={panel.isMaximized ? "100vh" : "95vh"}
                  ref={aiPanelRef}
                  style={styleFromState()}
                  onResizeStop={(e, dir, ref) => {
                    if (panel.isMaximized || panel.isMinimized) return;

                    const rect = ref.getBoundingClientRect();
                    const safeHeight = Math.min(
                      rect.height,
                      window.innerHeight * 0.95
                    );
                    setPanel((p) => ({
                      ...p,
                      last: {
                        width: rect.width,
                        height: safeHeight,
                        ...toBottomRight(rect),
                      },
                    }));
                  }}
                  className={`bg-white border border-gray-300 rounded-xl shadow-2xl flex flex-col transition-all duration-300 ease-in-out
                      ${panel.isMinimized ? "overflow-hidden" : ""}`}
                >
                  {/* header */}
                  <div className="sticky top-0 bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 text-white flex items-center justify-between px-4 py-3 border-b rounded-t-xl">
                    <h2 className="text-lg font-semibold">AI Assistance</h2>
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1 border-r border-white/20 pr-3">
                        <button
                          type="button"
                          className={`py-1.5 px-3 rounded-md text-xs font-medium border border-white/30 outline-none bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all duration-200 ${
                            !hasAskedQuestion
                              ? "opacity-50 cursor-not-allowed"
                              : "cursor-pointer"
                          }`}
                          onClick={resetChat}
                          disabled={!hasAskedQuestion}
                        >
                          New Chat
                        </button>
                        <Tooltip title="Data Preview">
                          <button
                            onClick={() => setTableInfoModalOpen(true)}
                            className="flex items-center space-x-1 py-1.5 px-3 rounded-md text-xs text-white hover:bg-white/20 font-medium border border-white/30 outline-none bg-white/10 backdrop-blur-sm transition-all duration-200"
                          >
                            <span>Data Preview</span>
                          </button>
                        </Tooltip>
                        <Tooltip
                          title={
                            showHistory
                              ? "Hide Saved Queries"
                              : "Show Saved Queries"
                          }
                        >
                          <button
                            className="p-2 text-white rounded-md hover:bg-white/20 transition-all duration-200"
                            onClick={() => setShowHistory((h) => !h)}
                          >
                            <MdOutlineHistory className="text-white w-5 h-5" />
                          </button>
                        </Tooltip>
                      </div>
                      <Tooltip
                        title={
                          panel.isMaximized ? "Exit fullscreen" : "Fullscreen"
                        }
                      >
                        <button
                          onClick={toggleMaximize}
                          className="p-1.5 hover:bg-white/20 rounded-md transition-all duration-200"
                        >
                          {panel.isMaximized ? (
                            <FiMinimize2 className="w-5 h-5" />
                          ) : (
                            <FiMaximize2 className="w-5 h-5" />
                          )}
                        </button>
                      </Tooltip>

                      {/* <Tooltip
                        title={panel.isMinimized ? "Restore" : "Minimize"}
                      >
                        <button
                          onClick={toggleMinimize}
                          className="p-1.5 hover:bg-white/20 rounded-md transition-all duration-200"
                        >
                          <FiMinus className="text-white w-5 h-5" />
                        </button>
                      </Tooltip> */}
                      <Tooltip
                        title={panel.isMinimized ? "Restore" : "Minimize"}
                      >
                        <button
                          onClick={toggleMinimize}
                          className="p-1.5 hover:bg-white/20 rounded-md transition-all duration-200"
                        >
                          {panel.isMinimized ? (
                            <FiChevronUp className="text-white w-5 h-5" /> // restore
                          ) : (
                            <FiMinus className="text-white w-5 h-5" /> // minimize
                          )}
                        </button>
                      </Tooltip>

                      <Tooltip title="Close">
                        <button
                          onClick={closePanel}
                          className="p-1.5 hover:bg-white/20 rounded-md transition-all duration-200"
                        >
                          <AiOutlineClose className="w-5 h-5" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  {/* body */}
                  {!panel.isMinimized && (
                    <>
                      <div className="flex-1 overflow-hidden flex">
                        {/* ------------ main chat ------------ */}
                        <div
                          className={`p-4 overflow-y-auto transition-all duration-300
                              ${
                                historyFull
                                  ? "hidden w-0"
                                  : showHistory
                                  ? panel.isMaximized
                                    ? "w-3/4"
                                    : "w-1/2"
                                  : "w-full"
                              }`}
                        >
                          {messages.map((msg, i) => {
                            const isUser = msg.role === "user";
                            const isViz = !!msg.data;
                            const isError = msg.role === "error";
                            const isThinking = msg.thinking;
                            // The two AI bubbles we still want capped at 80%
                            const isSpecialAI =
                              !isUser &&
                              (i === 0 || msg.content === "AI is thinking...");

                            let widthClasses;
                            const isStopped =
                              msg.content === "⏹ Stopped" ||
                              msg.content === "Command stopped";

                            if (isUser) {
                              widthClasses = "max-w-[80%]";
                            } else if (isSpecialAI) {
                              widthClasses = "max-w-[80%]";
                            } else if (isStopped) {
                              // readable, but not as wide as viz
                              widthClasses = "max-w-[70%]";
                            } else if (panel.isMaximized) {
                              widthClasses = "w-[85%]";
                            } else if (isViz) {
                              widthClasses = "min-w-[50%] max-w-[90%]";
                            } else {
                              widthClasses = "w-full";
                            }

                            return (
                              // <div
                              //   key={i}
                              //   className={`mb-4 flex ${isUser ? "justify-end" : "justify-start"
                              //     }`}
                              // >
                              <div
                                key={msg.id ?? i}
                                className={`mb-4 flex ${
                                  isUser ? "justify-end" : "justify-start"
                                }`}
                              >
                                {/* AI avatar */}
                                {!isUser && (
                                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center mr-2">
                                    <img
                                      src={Robot}
                                      alt="avatar"
                                      className="w-6 h-6 rounded-full"
                                    />
                                  </div>
                                )}

                                {/* Message bubble */}
                                <div
                                  className={`
                              p-3 rounded-lg text-sm
                              ${
                                isUser
                                  ? "bg-blue-500 text-white"
                                  : isError
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-800"
                              }
                              ${widthClasses}
                            `}
                                >
                                  {isError ? (
                                    <ErrorBubble
                                      msg={msg}
                                      sendMessage={sendMessage}
                                    />
                                  ) : isViz ? (
                                    // <VisualizationComponent
                                    //   data={msg.data}
                                    //   messageIndex={i}
                                    //   messageId={msg.id}
                                    //   sendMessage={sendMessage}
                                    //   chartsLoading={chartLoadingId === msg.id}
                                    //   onRefreshWithSQL={refreshMessageWithSQL}
                                    //   onSaveQuery={(messageId, data) =>
                                    //     handleSaveQuery(messageId, data)
                                    //   }
                                    //   isSaving={!!savingByMessage[msg.id]}
                                    //   isSaved={
                                    //     savedByMessage[msg.id] ||
                                    //     savedQueriesSet.has(
                                    //       msg.data?.query || ""
                                    //     )
                                    //   }
                                    // />
                                    <VisualizationComponent
                                      data={msg.data}
                                      messageIndex={i}
                                      messageId={msg.id}
                                      sendMessage={sendMessage}
                                      chartsLoading={chartLoadingId === msg.id}
                                      onRefreshWithSQL={onRefreshWithSQL}
                                      onSaveQuery={onSaveQueryCb}
                                      isSaving={!!savingByMessage[msg.id]}
                                      isSaved={
                                        savedByMessage[msg.id] ||
                                        savedQueriesSet.has(
                                          msg.data?.query || ""
                                        )
                                      }
                                    />
                                  ) : isThinking ? (
                                    <div className="space-y-2 text-gray-700">
                                      <div className="space-y-2 text-gray-700">
                                        <div className="flex items-center gap-2">
                                          <span className="text-blue-500 font-semibold animate-pulse">
                                            {msg.content}
                                          </span>
                                        </div>
                                      </div>
                                      <style>
                                        {`
                            @keyframes shine {
                              0% { background-position: 200% center; }
                              100% { background-position: -200% center; }
                            }
                            `}
                                      </style>
                                    </div>
                                  ) : (
                                    <p>{msg.content}</p>
                                  )}
                                </div>

                                {/* Standalone pause button */}
                                {isThinking && (
                                  <button
                                    type="button"
                                    // onClick={handlePauseThinking}
                                    onClick={handleStopThinking}
                                    className="self-center p-1.5 rounded-full hover:bg-gray-200 text-gray-700 ml-4"
                                    title="Stop"
                                  >
                                    <IconPlayerStop size={18} />
                                  </button>
                                )}

                                {/* User avatar */}
                                {isUser && (
                                  <img
                                    src={Profile}
                                    alt="User"
                                    className="w-8 h-8 rounded-full ml-2"
                                  />
                                )}
                              </div>
                            );
                          })}

                          <div ref={messagesEndRef} />
                        </div>

                        {/* ------------ history pane ------------ */}
                        {showHistory && (
                          <div
                            className={`bg-gray-50 h-full flex flex-col z-10 transition-all
                        ${
                          historyFull
                            ? "w-full"
                            : historySide
                            ? "w-1/4 border-l"
                            : "w-full border-l"
                        }`}
                          >
                            {/* ── fixed header ── */}
                            <div className="sticky top-0 bg-gray-100 border-b flex items-center px-3 py-2">
                              <button
                                onClick={() => setShowHistory(false)}
                                className="p-1 rounded hover:bg-gray-200"
                              >
                                <FiChevronLeft className="w-5 h-5 text-gray-600" />
                              </button>
                              <h3 className="flex-1 text-center text-sm font-semibold">
                                Chat history
                              </h3>
                            </div>

                            {/* ── fixed search bar ── */}
                            <div className="sticky top-[42px] bg-white border-b px-3 py-2">
                              <div className="flex items-center bg-gray-100 rounded-md px-3 py-2">
                                <FiSearch className="w-4 h-4 text-gray-500 mr-2" />
                                <input
                                  type="text"
                                  className="flex-1 bg-transparent text-sm focus:outline-none"
                                  placeholder="Search past chats"
                                  value={historySearch}
                                  onChange={(e) =>
                                    setHistorySearch(e.target.value)
                                  }
                                />
                              </div>
                            </div>

                            {/* ── scrollable list ── */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                              {filteredHistory.length === 0 ? (
                                <p className="text-xs text-gray-500 italic pt-4">
                                  No chats found.
                                </p>
                              ) : (
                                filteredHistory.map((item, idx) => (
                                  <div
                                    key={idx}
                                    className="group flex items-start justify-between w-full hover:bg-gray-100 rounded-md px-2 py-1.5"
                                  >
                                    <button
                                      onClick={(e) =>
                                        handleHistoryClick(e, item)
                                      }
                                      className="text-left flex-1"
                                    >
                                      <p className="text-sm font-medium text-gray-800 capitalize line-clamp-2">
                                        {item.title}
                                      </p>
                                      <p className="text-xs text-gray-500 mt-2">
                                        {new Date(
                                          item.timestamp
                                        ).toLocaleDateString("en-US", {
                                          day: "2-digit",
                                          month: "short",
                                          year: "numeric",
                                        })}
                                        ,{" "}
                                        {new Date(item.timestamp)
                                          .toLocaleTimeString("en-US", {
                                            hour: "numeric",
                                            minute: "2-digit",
                                            hour12: true,
                                          })
                                          .toLowerCase()}
                                      </p>
                                    </button>

                                    <button
                                      onClick={() => deleteChat(item.id)}
                                      className="p-1.5 rounded hover:bg-red-100 ml-2 flex-shrink-0"
                                      title="Delete chat"
                                    >
                                      <FiTrash2 className="w-4 h-4 text-red-500" />
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* suggested questions */}
                      {!aiIsThinking && (
                        <div className="px-4 py-3 transition-all duration-300 ease-in-out relative">
                          {/* Decorative gradient background with subtle pattern */}
                          <div className="absolute inset-0  opacity-90 z-0">
                            <div
                              className="absolute inset-0 opacity-5"
                              style={{
                                backgroundImage:
                                  "url('data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%236366f1' fill-opacity='0.2' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='1.5'/%3E%3Ccircle cx='13' cy='13' r='1.5'/%3E%3C/g%3E%3C/svg%3E')",
                                backgroundSize: "20px 20px",
                              }}
                            ></div>
                          </div>

                          {/* Content with z-index to appear above the background */}
                          <div className="relative z-10">
                            <div className="flex justify-start items-center gap-2">
                              <div className="w-1 h-5 bg-indigo-500 rounded-full mr-1"></div>
                              <h3 className="text-sm font-medium text-gray-800">
                                Suggested questions
                              </h3>
                              <button
                                onClick={toggleSuggestions}
                                className="p-1 hover:bg-white/50 rounded-full transition-all duration-150"
                                aria-label={
                                  suggestionsCollapsed
                                    ? "Expand suggestions"
                                    : "Collapse suggestions"
                                }
                              >
                                {suggestionsCollapsed ? (
                                  <TbCornerRightUp className="w-4 h-4 text-indigo-600" />
                                ) : (
                                  <TbCornerRightDown className="w-4 h-4 text-indigo-600" />
                                )}
                              </button>
                            </div>

                            {suggestedLoading ? (
                              <div className="mt-3 flex items-center gap-2 text-xs text-gray-600 italic bg-white/80 rounded-lg p-3 backdrop-blur-sm">
                                <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
                                Thinking of questions...
                              </div>
                            ) : (
                              <>
                                {!suggestionsCollapsed && (
                                  <div
                                    className={
                                      panel.isMaximized
                                        ? "flex flex-row gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-indigo-200 scrollbar-track-transparent"
                                        : "flex flex-col gap-2.5"
                                    }
                                  >
                                    {suggestedQuestions.map((q, idx) => (
                                      <div
                                        key={idx}
                                        onClick={() => handleSuggestedClick(q)}
                                        className={`mt-2 flex  items-center justify-between bg-white/80 hover:bg-white backdrop-blur-sm rounded-lg px-3.5 py-2.5 cursor-pointer transition-all duration-200 group border border-indigo-100 hover:border-indigo-200 hover:shadow-md inset-0 bg-gradient-to-r from-blue-50 to-purple-50 opacity-90 ${
                                          panel.isMaximized
                                            ? "min-w-max max-w-[90%] flex-shrink-0"
                                            : "w-full"
                                        }`}
                                      >
                                        <span className="text-xs text-gray-700 break-normal mr-3 line-clamp-2 ">
                                          {q}
                                        </span>
                                      </div>
                                    ))}

                                    {!suggestedLoading &&
                                      suggestedQuestions.length === 0 && (
                                        <div className="mt-3 flex items-center justify-center p-4 text-sm text-gray-600 italic  backdrop-blur-sm rounded-lg border border-indigo-100">
                                          No suggestions available right now
                                        </div>
                                      )}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {/* input */}
                      {/* <div className="sticky bottom-0 bg-white border-t px-2 py-3">
                        <form
                          onSubmit={sendMessage}
                          className="flex items-center bg-gray-100 rounded-md px-4 py-2"
                        >
                          <input
                            ref={inputRef}
                            type="text"
                            className="flex-grow py-1 bg-transparent focus:outline-none text-sm text-gray-800"
                            placeholder="Type your question"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                          />

                          {isListening ? (
                            <button
                              type="button"
                              onClick={handleStopVoiceInput}
                              className="mx-1 p-2 bg-red-500 text-white rounded-full animate-pulse"
                              disabled={isLoadingResponse}
                            >
                              <TbMicrophoneOff size={18} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleVoiceInput}
                              className="text-gray-500 mx-1 p-2 rounded-full hover:bg-gray-200 transition-colors duration-200"
                              disabled={isLoadingResponse}
                            >
                              <TbMicrophone size={18} />
                            </button>
                          )}
                          <button
                            type="submit"
                            className="p-2 rounded-full text-white ml-1 bg-gradient-app btn-with-hover-effect"
                          >
                            <LuSend className="w-5 h-5" />
                          </button>
                        </form>
                        <p className="mt-2 text-right text-xs text-gray-500 italic">
                          EmbedAI can make mistakes. Verify important
                          information.
                        </p>
                      </div> */}

                      {/* input */}
                      <div className="sticky bottom-0 bg-white border-t px-2 py-3">
                        <ChatInput
                          onSend={sendMessage}
                          disabled={isLoadingResponse}
                          isListening={isListening}
                          onStartVoice={handleVoiceInput}
                          onStopVoice={handleStopVoiceInput}
                        />
                        <p className="mt-2 text-right text-xs text-gray-500 italic">
                          EmbedAI can make mistakes. Verify important
                          information.
                        </p>
                      </div>
                    </>
                  )}
                </Resizable>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ───── dashboard embeds ───── */}
      <div className="flex flex-col justify-center items-center h-full bg-white p-2 mt-4 py-8 px-10">
        {loadingDashboard ? (
          <div className="flex justify-center items-center w-full h-full">
            <LoaderDashboard />
            <span className="ml-2">Loading Dashboard</span>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="w-full h-full max-w-full max-h-full overflow-hidden"
          >
            {dashboardPlatform === "0" && (
              <iframe
                ref={iframeRef}
                id="iframe1"
                src=""
                className="w-full h-full"
              />
            )}
            {dashboardPlatform === "1" && (
              <div ref={powerBIRef} className="w-full h-full">
                <PowerBIEmbed
                  cssClassName="powerbi-embed w-full h-full"
                  embedConfig={{
                    type: "report",
                    id: powerBiReportId,
                    embedUrl: powerBiEmbedUrl,
                    accessToken: powerBiAccessToken,
                    tokenType: models.TokenType.Embed,
                    settings: {
                      panes: { filters: { expanded: false, visible: true } },
                    },
                  }}
                />
              </div>
            )}
            {dashboardPlatform === "2" && (
              <tableau-viz
                id="tableauViz"
                src={embedLink}
                token={embedToken}
                className="w-full h-full"
              />
            )}
          </div>
        )}
      </div>

      {/* Table Info Modal with highest z-index and tab switching */}
      {tableInfoModalOpen && (
        <div
          className="relative z-[9999]"
          aria-labelledby="modal-title"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity z-[9998]"
            aria-hidden="true"
            onClick={(e) => {
              e.stopPropagation();
              setTableInfoModalOpen(false);
            }} // close modal only
          />
          <div className="fixed inset-0 z-[9999] w-screen overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
              <div
                className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-4xl flex flex-col z-[9999]"
                style={{ height: "650px" }}
              >
                {/* Header */}
                <div className="bg-white border-b border-gray-200 z-[10000] sticky top-0">
                  {/* Top section with title and close button */}
                  <div className="px-6 py-4 flex items-center justify-between">
                    <h3
                      className="text-lg font-semibold text-gray-900"
                      id="modal-title"
                    >
                      Preview
                    </h3>
                    <button
                      onClick={() => setTableInfoModalOpen(false)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <IconX size={20} strokeWidth={2} />
                    </button>
                  </div>

                  {/* Tabs section - Dynamic table names with working onClick */}
                  <div className="flex overflow-x-auto overflow-y-hidden border-b border-gray-200 whitespace-nowrap ">
                    {tableInfo &&
                      Object.keys(tableInfo).map((tableName) => (
                        <button
                          key={tableName}
                          className={`inline-flex items-center h-10 px-4 -mb-px text-sm text-center ${
                            activeTable === tableName
                              ? "text-blue-600 bg-transparent border-b-2 border-blue-500 "
                              : "text-gray-700 bg-transparent border-b-2 border-transparent hover:border-gray-400"
                          } sm:text-base whitespace-nowrap cursor-pointer focus:outline-none transition-colors`}
                          onClick={() => handleTabSwitch(tableName)}
                        >
                          {tableName}
                        </button>
                      ))}
                  </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto bg-gray-50 relative">
                  {isLoadingPrompts ? (
                    <div className="flex flex-col items-center justify-center h-full p-12">
                      <svg
                        className="animate-spin h-12 w-12 text-gray-400 mb-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        ></path>
                      </svg>
                      <p className="text-gray-500 text-center">
                        Please wait, table content is loading...
                      </p>
                    </div>
                  ) : dataSample && dataSample.length > 0 ? (
                    <>
                      {/* REAL horizontal scroller around table */}
                      <div ref={tableScrollRef} className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          {/* <thead className="bg-gray-100 sticky top-0 z-[9999]">
                      <tr>
                        {Object.keys(dataSample[0]).map((key, index) => (
                          <th
                            key={index}
                            className="px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider border-b border-gray-200 text-left"
                          >
                            {key}
                          </th>
                        ))}
                      </tr>
                    </thead> */}
                          <thead className="bg-gray-100 sticky top-0 z-[9999]">
                            <tr>
                              {Object.keys(dataSample[0]).map((key, index) => {
                                // Get the matching datatype from tableInfo for the active table
                                const colInfo = tableInfo[
                                  activeTable
                                ]?.columns?.find(
                                  (col) => col.column_name === key
                                );
                                const dataType = colInfo
                                  ? colInfo.data_type
                                  : "";

                                return (
                                  <th
                                    key={index}
                                    className="px-6 py-3 text-xs font-medium text-gray-800 uppercase tracking-wider border-b border-gray-200 text-left"
                                  >
                                    <div className="flex flex-col">
                                      <span>{key}</span>
                                      {dataType && (
                                        <span className="text-[10px] font-normal text-gray-600 normal-case">
                                          ({dataType})
                                        </span>
                                      )}
                                    </div>
                                  </th>
                                );
                              })}
                            </tr>
                          </thead>

                          <tbody className="bg-white divide-y divide-gray-100">
                            {dataSample.map((row, rowIndex) => (
                              <tr
                                key={rowIndex}
                                className="hover:bg-blue-50 transition-colors"
                              >
                                {Object.keys(row).map((key, colIndex) => (
                                  <td
                                    key={colIndex}
                                    className={`px-6 py-4 whitespace-nowrap text-sm ${
                                      colIndex === 0
                                        ? "font-medium text-gray-900"
                                        : "text-gray-700"
                                    }`}
                                  >
                                    {row[key] === null ? (
                                      <span className="text-gray-400 italic">
                                        null
                                      </span>
                                    ) : (
                                      String(row[key])
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* STICKY proxy horizontal scrollbar (always visible) */}
                      <div className="sticky bottom-0 left-0 right-0 bg-gray-50 border-t">
                        <div
                          ref={hProxyRef}
                          className="overflow-x-auto"
                          style={{
                            height: 14,
                          }} /* thin bar; tweak if you want thicker */
                          aria-hidden="true"
                        >
                          <div ref={hProxyInnerRef} className="h-3" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full p-12">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-12 w-12 text-gray-300 mb-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect
                          x="3"
                          y="3"
                          width="18"
                          height="18"
                          rx="2"
                          ry="2"
                        ></rect>
                        <line x1="3" y1="9" x2="21" y2="9"></line>
                        <line x1="9" y1="21" x2="9" y2="9"></line>
                      </svg>
                      <p className="text-gray-500 text-center">
                        No data available in this table
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex items-center justify-between mt-auto sticky bottom-0 z-[9999]">
                  <p className="text-sm text-gray-600">
                    Total number of rows showing:{" "}
                    <span className="font-medium">
                      {dataSample ? dataSample.length : 0}
                    </span>
                  </p>
                  {activeTable && (
                    <p className="text-sm text-gray-600">
                      Current table:{" "}
                      <span className="font-medium">{activeTable}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewDashboard;

/* ─────────────────────────────────────────────────────────── */
