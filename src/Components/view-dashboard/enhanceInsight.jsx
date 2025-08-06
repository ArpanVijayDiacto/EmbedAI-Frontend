import React from "react";
import reactStringReplace from "react-string-replace";
import {
    IconTrendingUp,
    IconTrendingDown,
    IconBulb
} from "@tabler/icons-react";

/* ---------- regex building blocks ---------- */
const CURRENCY = "\\$\\s?-?\\d{1,3}(?:,?\\d{3})*(?:\\.\\d+)?";
const NUMBER = "-?\\d{1,3}(?:,?\\d{3})*(?:\\.\\d+)?";
const PERCENT = `${NUMBER}%`;

/* ---------- highlight rules ---------- */
const RULES = [
    /* 1️⃣  explicit *profit* / *revenue* / *income* phrase + value */
    {
        regex: new RegExp(`\\b(net\\s+)?(profit|revenue|income|surplus)\\s*(?:of|is|:)\\s*(${CURRENCY})`, "gi"),
        replacer: (match, i, ...groups) => {
            const value = groups[2];
            return (
                <span key={`profit-${i}`} className="inline-flex items-center font-bold text-green-600">
                    <IconTrendingUp size={14} className="mr-1" /> {match.replace(value, '')}
                    <span className="ml-1">{value}</span>
                </span>
            );
        }
    },
    /* 2️⃣  explicit *loss* / *expense* phrase + value */
    {
        regex: new RegExp(`\\b(net\\s+)?(loss|expense|deficit)\\s*(?:of|is|:)\\s*(${CURRENCY})`, "gi"),
        replacer: (m, i, ...groups) => {
            const value = groups[2];
            return (
                <span key={`loss-${i}`} className="inline-flex items-center font-bold text-red-600">
                    <IconTrendingDown size={14} className="mr-1" /> {m.replace(value, '')}
                    <span className="ml-1">{value}</span>
                </span>
            );
        }
    },
    /* 3️⃣  standalone positive currency numbers (no minus sign) */
    {
        regex: new RegExp(`(?<!-)${CURRENCY}`, "g"),
        replacer: (m, i) => (
            <span key={`posnum-${i}`} className="font-bold text-green-600">{m}</span>
        )
    },
    /* 4️⃣  standalone negative currency numbers */
    {
        regex: new RegExp(`-${CURRENCY.slice(1)}`, "g"),
        replacer: (m, i) => (
            <span key={`negnum-${i}`} className="font-bold text-red-600">{m}</span>
        )
    },
    /* 5️⃣  percentages */
    {
        regex: new RegExp(PERCENT, "g"),
        replacer: (m, i) => (
            <span key={`pct-${i}`} className="font-bold text-blue-600">{m}</span>
        )
    },
    /* 6️⃣  US state codes */
    {
        regex:
            /\b(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\b/g,
        replacer: (m, i) => (
            <span key={`state-${i}`} className="inline-block px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-xs font-medium">
                {m}
            </span>
        )
    }
];

/* ---------- bullet icon helper ---------- */
// function pickIcon(text) {
//     if (/(\bprofit|\brevenue|\bgain|\bsurplus|\+$|\+\$)/i.test(text)) return <IconTrendingUp size={14} className="text-green-600 mr-2" />;
//     if (/(\bloss|\bexpense|\bdeficit|-\$|-\d)/i.test(text)) return <IconTrendingDown size={14} className="text-red-600 mr-2" />;
//     return <IconBulb size={14} className="text-yellow-500 mr-2" />;
// }

/* ---------- main transform ---------- */
export function enhanceInsight(text) {
    let parts = [text];

    RULES.forEach(({ regex, replacer }) => {
        parts = parts.flatMap(chunk =>
            typeof chunk === "string"
                ? reactStringReplace(chunk, regex, replacer)
                : chunk
        );
    });

    return parts;
}

// export { pickIcon };
