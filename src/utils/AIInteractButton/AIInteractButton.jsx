// import React from 'react';
// import Robot from "../../assets/robot.png";

// export default function AIInteractButton({ onView }) {
//     return (
//         <button
//             type="button"
//             onClick={onView}
//             className="interact-button"
//         >
//             {/* Floating points/bubbles */}
//             <div className="points-wrapper">
//                 <i className="point"></i>
//                 <i className="point"></i>
//                 <i className="point"></i>
//                 <i className="point"></i>
//                 <i className="point"></i>
//                 <i className="point"></i>
//                 <i className="point"></i>
//                 <i className="point"></i>
//                 <i className="point"></i>
//                 <i className="point"></i>
//             </div>

//             {/* Button content */}
//             <span className="inner">
//                 <img src={Robot} alt="Robot" className="w-4 h-4" />
//                 INTERACT
//             </span>

//             <style jsx>{`
//         .interact-button {
//           cursor: pointer;
//           position: relative;
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           overflow: hidden;
//           transition: all 0.2s ease;
//           background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
//           border-radius: 0.375rem;
//           border: none;
//           outline: none;
//           padding: 0.5rem 1.5rem;
//         }

//         .interact-button:hover {
//           background: linear-gradient(135deg, #1d4ed8 0%, #4338ca 100%);
//           box-shadow: 0 1px 3px 0 rgba(59, 130, 246, 0.3);
//         }

//         .interact-button::before {
//           content: "";
//           position: absolute;
//           inset: 1px;
//           transition: all 0.5s ease-in-out;
//           border-radius: calc(0.375rem - 1px);
//           z-index: 0;
//           background: linear-gradient(
//             177.95deg,
//             rgba(255, 255, 255, 0.15) 0%,
//             rgba(255, 255, 255, 0) 100%
//           );
//         }

//         .interact-button:active {
//           transform: scale(0.95);
//         }

//         /* Floating bubbles/points */
//         .points-wrapper {
//           overflow: hidden;
//           width: 100%;
//           height: 100%;
//           pointer-events: none;
//           position: absolute;
//           z-index: 1;
//           top: 0;
//           left: 0;
//         }

//         .points-wrapper .point {
//           bottom: -10px;
//           position: absolute;
//           animation: floating-points infinite ease-in-out;
//           pointer-events: none;
//           width: 2px;
//           height: 2px;
//           background-color: rgba(255, 255, 255, 0.9);
//           border-radius: 9999px;
//           box-shadow: 0 0 4px rgba(255, 255, 255, 0.5);
//         }

//         @keyframes floating-points {
//           0% {
//             transform: translateY(0);
//             opacity: 0;
//           }
//           10% {
//             opacity: 1;
//           }
//           85% {
//             opacity: 0;
//           }
//           100% {
//             transform: translateY(-55px);
//             opacity: 0;
//           }
//         }

//         .points-wrapper .point:nth-child(1) {
//           left: 10%;
//           animation-duration: 2.35s;
//           animation-delay: 0.2s;
//         }
//         .points-wrapper .point:nth-child(2) {
//           left: 30%;
//           animation-duration: 2.5s;
//           animation-delay: 0.5s;
//         }
//         .points-wrapper .point:nth-child(3) {
//           left: 25%;
//           animation-duration: 2.2s;
//           animation-delay: 0.1s;
//         }
//         .points-wrapper .point:nth-child(4) {
//           left: 44%;
//           animation-duration: 2.05s;
//           animation-delay: 0s;
//         }
//         .points-wrapper .point:nth-child(5) {
//           left: 50%;
//           animation-duration: 1.9s;
//           animation-delay: 0s;
//         }
//         .points-wrapper .point:nth-child(6) {
//           left: 75%;
//           animation-duration: 1.5s;
//           animation-delay: 1.5s;
//         }
//         .points-wrapper .point:nth-child(7) {
//           left: 88%;
//           animation-duration: 2.2s;
//           animation-delay: 0.2s;
//         }
//         .points-wrapper .point:nth-child(8) {
//           left: 58%;
//           animation-duration: 2.25s;
//           animation-delay: 0.2s;
//         }
//         .points-wrapper .point:nth-child(9) {
//           left: 98%;
//           animation-duration: 2.6s;
//           animation-delay: 0.1s;
//         }
//         .points-wrapper .point:nth-child(10) {
//           left: 65%;
//           animation-duration: 2.5s;
//           animation-delay: 0.2s;
//         }

//         /* Button content */
//         .inner {
//           z-index: 2;
//           gap: 6px;
//           position: relative;
//           width: 100%;
//           color: white;
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           font-size: 0.75rem;
//           font-weight: 600;
//           line-height: 1.5;
//           letter-spacing: 0.025em;
//         }
//       `}</style>
//         </button>
//     );
// }


// // import React from 'react'
// // import './AIInteractButton.css'
// // import Robot from "../../assets/robot.png";

// // const AIInteractButton = () => {
// //   return (
// //     <button className="snake-btn">
// //       <span></span>
// //       <span></span>
// //       <span></span>
// //       <span></span>

// //       {/* Container to align Icon and Text */}
// //       <div className="btn-content">
// //         <img src={Robot} alt="Robot Icon" className="btn-icon" />
// //         Button Text
// //       </div>
// //     </button>
// //   )
// // }

// // export default AIInteractButton


import React, { useEffect, useState } from "react";
import { darken, hexToRgb } from "../../Components/branding/Branding"; // keep these


export default function AIInteractButton({ onClick, text = "INTERACT" }) {

const DEFAULT_BRAND_COLOR = "#4f46e5";

const normalizeHex = (v) => {
  const raw = String(v || "").trim();
  if (!raw) return "";
  return raw.startsWith("#") ? raw : `#${raw}`;
};

const isValidHex6 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());

const readBrandPrimary = () => {
  if (typeof window === "undefined") return DEFAULT_BRAND_COLOR;

  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue("--brand-button-primary-bg")
    .trim();

  const hex = normalizeHex(raw);
  return isValidHex6(hex) ? hex : DEFAULT_BRAND_COLOR;
};

const [baseColor, setBaseColor] = useState(DEFAULT_BRAND_COLOR);

useEffect(() => {
  const update = () => setBaseColor(readBrandPrimary());

  update(); // initial

  // watch for applyBrandingToDocument() updating documentElement style
  const obs = new MutationObserver(update);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });

  return () => obs.disconnect();
}, []);


const gradStart = baseColor;
const gradEnd = `color-mix(in srgb, ${baseColor} 85%, black)`;

const hoverStart = `color-mix(in srgb, ${baseColor} 90%, black)`;
const hoverEnd = `color-mix(in srgb, ${baseColor} 75%, black)`;

// Shadow compatible with CSS vars
const shadowColor = `color-mix(in srgb, ${baseColor} 30%, transparent)`;



  return (
    <button
      type="button"
      onClick={onClick}
      className="interact-button"
    >
      {/* Floating points/bubbles */}
      <div className="points-wrapper">
        {[...Array(10)].map((_, i) => (
          <i key={i} className="point"></i>
        ))}
      </div>

      {/* Button content */}
      <span className="inner">
        {/* Ensure explicit size in case Tailwind isn't loaded */}
        {/* <img src={Robot} alt="Robot" style={{ width: '1rem', height: '1rem'}} /> */}
        {text}
      </span>

      <style >{`
  .interact-button {
    cursor: pointer;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    transition: all 0.2s ease;

    background: linear-gradient(135deg, ${gradStart} 0%, ${gradEnd} 100%);

    border-radius: 0.375rem;
    border: none;
    outline: none;
    padding: 0.5rem 1.5rem;
  }

  .interact-button:hover {
    background: linear-gradient(135deg, ${hoverStart} 0%, ${hoverEnd} 100%);
    box-shadow: 0 1px 3px 0 ${shadowColor};
  }

  .interact-button::before {
    content: "";
    position: absolute;
    inset: 1px;
    transition: all 0.5s ease-in-out;
    border-radius: calc(0.375rem - 1px);
    z-index: 0;
    background: linear-gradient(
      177.95deg,
      rgba(255, 255, 255, 0.15) 0%,
      rgba(255, 255, 255, 0) 100%
    );
  }

  .interact-button:active {
    transform: scale(0.95);
  }

  .points-wrapper {
    overflow: hidden;
    width: 100%;
    height: 100%;
    pointer-events: none;
    position: absolute;
    z-index: 1;
    top: 0;
    left: 0;
  }

  .points-wrapper .point {
    bottom: -10px;
    position: absolute;
    animation: floating-points infinite ease-in-out;
    pointer-events: none;
    width: 2px;
    height: 2px;
    background-color: rgba(255, 255, 255, 0.9);
    border-radius: 9999px;
    box-shadow: 0 0 4px rgba(255, 255, 255, 0.5);
  }

  @keyframes floating-points {
    0% { transform: translateY(0); opacity: 0; }
    10% { opacity: 1; }
    85% { opacity: 0; }
    100% { transform: translateY(-55px); opacity: 0; }
  }

  .points-wrapper .point:nth-child(1) { left: 10%; animation-duration: 2.35s; animation-delay: 0.2s; }
  .points-wrapper .point:nth-child(2) { left: 30%; animation-duration: 2.5s; animation-delay: 0.5s; }
  .points-wrapper .point:nth-child(3) { left: 25%; animation-duration: 2.2s; animation-delay: 0.1s; }
  .points-wrapper .point:nth-child(4) { left: 44%; animation-duration: 2.05s; animation-delay: 0s; }
  .points-wrapper .point:nth-child(5) { left: 50%; animation-duration: 1.9s; animation-delay: 0s; }
  .points-wrapper .point:nth-child(6) { left: 75%; animation-duration: 1.5s; animation-delay: 1.5s; }
  .points-wrapper .point:nth-child(7) { left: 88%; animation-duration: 2.2s; animation-delay: 0.2s; }
  .points-wrapper .point:nth-child(8) { left: 58%; animation-duration: 2.25s; animation-delay: 0.2s; }
  .points-wrapper .point:nth-child(9) { left: 98%; animation-duration: 2.6s; animation-delay: 0.1s; }
  .points-wrapper .point:nth-child(10) { left: 65%; animation-duration: 2.5s; animation-delay: 0.2s; }

  .inner {
    z-index: 2;
    gap: 6px;
    position: relative;
    width: 100%;
    color: white;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: 0.025em;
    font-family: inherit;
  }
`}</style>

    </button>
  );
}