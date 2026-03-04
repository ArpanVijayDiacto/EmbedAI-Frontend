

// AiChatConversation.jsx
import React, { useEffect, useRef } from "react";
import {
    TbSparkles, TbUser,
    TbServer, TbDatabase, TbTable, TbBrain, TbPlayerPlay,
    TbCheck, TbLoader2, TbAlertCircle
} from "../../icons/Icons.jsx";
import AiResponse from "./AiResponse";

// --- HELPERS (UserBubble, AiBubbleWrapper, AiThinking, ErrorMessage) ---
// (Keep these exactly as defined in previous steps to save space and avoid errors)

const UserBubble = ({ text }) => (
    <div className="flex w-full justify-end mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
        <div className="max-w-5xl px-5 py-3 text-sm leading-relaxed shadow-sm relative break-words bg-[var(--brand-button-primary-bg)] text-white rounded-2xl rounded-tr-sm">
            {text}
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0 ml-3 mt-1">
            <TbUser className="w-4 h-4 text-slate-500" />
        </div>
    </div>
);

const AiBubbleWrapper = ({ children, isDocked }) => (
    <div className={`flex w-full mb-8 animate-in fade-in slide-in-from-bottom-2 duration-300 ${isDocked ? "flex-col items-start gap-2" : "flex-row items-start gap-4"}`}>
        <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
            <TbSparkles className="w-4 h-4 text-[var(--brand-button-primary-bg)]" />
        </div>
        <div className={`w-full max-w-full ${isDocked ? "" : "max-w-5xl"}`}>
            {children}
        </div>
    </div>
);

const AiThinking = ({ stepInfo }) => {
    // Backend steps: 1=Metadata, 2=Connect, 3=Schema, 4=Gen SQL, 5=Exec
    const steps = [
        { id: 1, text: "Fetching metadata...", icon: TbServer },
        { id: 2, text: "Connecting to database...", icon: TbDatabase },
        { id: 3, text: "Analyzing schema...", icon: TbTable },
        { id: 4, text: "Generating SQL query...", icon: TbBrain },
        { id: 5, text: "Executing query...", icon: TbPlayerPlay },
    ];
    const currentStepNum = stepInfo?.step || 1;
    return (
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--brand-button-primary-bg)] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--brand-button-primary-bg)]"></span>
                </span>
                <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Processing Request</span>
            </div>
            <div className="p-4 space-y-4">
                {steps.map((s) => {
                    const isCompleted = s.id < currentStepNum;
                    const isCurrent = s.id === currentStepNum;
                    const isPending = s.id > currentStepNum;
                    if (isPending) return null;
                    return (
                        <div key={s.id} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
                            <div className={`p-1.5 rounded-md flex items-center justify-center transition-colors ${isCompleted ? "bg-green-100 text-green-600" : "bg-slate-100 text-[var(--brand-button-primary-bg)]"
                                }`}>
                                {isCompleted ? <TbCheck className="w-3.5 h-3.5" /> : <s.icon className="w-3.5 h-3.5" />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-slate-700">{isCurrent ? stepInfo.message : s.text}</p>
                            </div>
                            {isCurrent && <TbLoader2 className="w-3.5 h-3.5 text-[var(--brand-button-primary-bg)] animate-spin" />}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const ErrorMessage = ({ message }) => (
    <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 flex items-start gap-3">
        <TbAlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="text-sm">
            <p className="font-semibold">Unable to process request</p>
            <p className="mt-1 opacity-90">{message}</p>
        </div>
    </div>
);

// ✅ MAIN COMPONENT
export default function AiChatConversation({ messages = [], isDocked, onRunUpdate }) {
    const latestRef = useRef(null);

    // Scroll Logic
    useEffect(() => {
        if (latestRef.current) {
            latestRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [messages.length, messages[messages.length - 1]?.stepInfo?.step]);

    if (!messages || messages.length === 0) {
        return (
            <div className="flex-1 min-h-0 overflow-auto p-4 flex items-center justify-center bg-slate-50/50">
                <div className="w-full max-w-5xl space-y-8 text-center px-4">
                    <div className="flex justify-center">
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center rotate-3 transition-transform hover:rotate-6">
                            <TbSparkles className="w-8 h-8 text-[var(--brand-button-primary-bg)]" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <h2 className="text-xl font-semibold text-slate-800">How can I help you today?</h2>
                        <p className="text-sm text-slate-500">Ask about your data, metrics, or generate reports.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 min-h-0 overflow-x-hidden overflow-y-auto p-4 sm:p-6 bg-slate-50/30">
            <div className={`mx-auto ${isDocked ? 'max-w-full' : 'max-w-[80rem]'}`}>
                {messages.map((m, index) => {
                    const isLatest = index === messages.length - 1;

                    if (m.role === "user") {
                        return <UserBubble key={m.id} text={m.text} />;
                    } else {
                        return (
                            <div key={m.id} ref={isLatest ? latestRef : null} className="scroll-mt-24">
                                <AiBubbleWrapper isDocked={isDocked}>
                                    {m.loading ? (
                                        <AiThinking stepInfo={m.stepInfo} />
                                    ) : m.status === "error" ? (
                                        <ErrorMessage message={m.errorMsg} />
                                    ) : (
                                        // ✅ PASS onRunQuery here
                                        // <AiResponse
                                        //     queryId={m.id} // Need ID to know which msg to update
                                        //     responseResult={m.data}
                                        //     responseQuery={m.sql}
                                        //     onRunQuery={(newSql) => onRunUpdate(m.id, newSql)}
                                        // />
                                        <AiResponse
                                            queryId={m.id}
                                            responseResult={m.data}
                                            responseQuery={m.sql}
                                            platform={m.platform} // ✅ Pass it down
                                            assetId={m.assetId}   // ✅ Pass it down
                                            onRunQuery={(newSql) => onRunUpdate(m.id, newSql)}
                                        />
                                    )}
                                </AiBubbleWrapper>
                            </div>
                        );
                    }
                })}
            </div>
            <div className="h-4" />
        </div>
    );
}