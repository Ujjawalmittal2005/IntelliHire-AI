import React from "react";

/**
 * Beautiful IntelliHire-AI Logo Component
 * A modern, professional logo with gradient effects
 */
const Logo = ({ size = "default", className = "" }) => {
  const sizeClasses = {
    small: "w-8 h-8",
    default: "w-12 h-12",
    large: "w-16 h-16",
    xlarge: "w-20 h-20",
  };

  const sizeClass = sizeClasses[size] || sizeClasses.default;

  return (
    <div className={`${sizeClass} ${className} relative`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Gradient Definitions */}
        <defs>
          <linearGradient
            id="logoGradient1"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              style={{ stopColor: "#8B5CF6", stopOpacity: 1 }}
            />
            <stop
              offset="50%"
              style={{ stopColor: "#EC4899", stopOpacity: 1 }}
            />
            <stop
              offset="100%"
              style={{ stopColor: "#F43F5E", stopOpacity: 1 }}
            />
          </linearGradient>
          <linearGradient
            id="logoGradient2"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              style={{ stopColor: "#06B6D4", stopOpacity: 1 }}
            />
            <stop
              offset="100%"
              style={{ stopColor: "#3B82F6", stopOpacity: 1 }}
            />
          </linearGradient>
          <linearGradient id="logoGradient3" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              style={{ stopColor: "#A855F7", stopOpacity: 0.8 }}
            />
            <stop
              offset="100%"
              style={{ stopColor: "#EC4899", stopOpacity: 0.8 }}
            />
          </linearGradient>

          {/* Glow Filter */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer Circle - Background */}
        <circle
          cx="50"
          cy="50"
          r="48"
          fill="url(#logoGradient1)"
          opacity="0.1"
        />

        {/* Main AI Brain/Head Shape */}
        <path
          d="M50 15 C 65 15, 75 25, 75 40 C 75 45, 73 50, 70 53 L 70 65 C 70 72, 65 77, 58 77 L 42 77 C 35 77, 30 72, 30 65 L 30 53 C 27 50, 25 45, 25 40 C 25 25, 35 15, 50 15 Z"
          fill="url(#logoGradient1)"
          filter="url(#glow)"
        />

        {/* AI Circuit Pattern - Left */}
        <circle cx="38" cy="35" r="3" fill="white" opacity="0.9" />
        <line
          x1="38"
          y1="35"
          x2="38"
          y2="45"
          stroke="white"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle cx="38" cy="48" r="2" fill="white" opacity="0.8" />

        {/* AI Circuit Pattern - Right */}
        <circle cx="62" cy="35" r="3" fill="white" opacity="0.9" />
        <line
          x1="62"
          y1="35"
          x2="62"
          y2="45"
          stroke="white"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle cx="62" cy="48" r="2" fill="white" opacity="0.8" />

        {/* Neural Network Pattern - Center */}
        <path
          d="M 45 55 L 50 60 L 55 55"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.9"
        />

        {/* Microphone/Interview Icon at bottom */}
        <rect
          x="47"
          y="68"
          width="6"
          height="8"
          rx="3"
          fill="url(#logoGradient2)"
          opacity="0.9"
        />
        <line
          x1="50"
          y1="76"
          x2="50"
          y2="80"
          stroke="url(#logoGradient2)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="45"
          y1="80"
          x2="55"
          y2="80"
          stroke="url(#logoGradient2)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Tech Accent Lines */}
        <path
          d="M 20 50 L 25 50"
          stroke="url(#logoGradient3)"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path
          d="M 75 50 L 80 50"
          stroke="url(#logoGradient3)"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.6"
        />
        <circle
          cx="15"
          cy="50"
          r="2"
          fill="url(#logoGradient3)"
          opacity="0.5"
        />
        <circle
          cx="85"
          cy="50"
          r="2"
          fill="url(#logoGradient3)"
          opacity="0.5"
        />

        {/* Small accent dots for AI feel */}
        <circle cx="32" cy="28" r="1.5" fill="white" opacity="0.6" />
        <circle cx="68" cy="28" r="1.5" fill="white" opacity="0.6" />
        <circle cx="40" cy="62" r="1.5" fill="white" opacity="0.5" />
        <circle cx="60" cy="62" r="1.5" fill="white" opacity="0.5" />
      </svg>
    </div>
  );
};

export default Logo;
