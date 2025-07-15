
"use client";
import React from 'react';

type HourglassProps = {
  progress: number; // 0 to 1
  isBreak: boolean;
  isActive: boolean;
};

const Hourglass = ({ progress, isBreak, isActive }: HourglassProps) => {
  const sandColor = isBreak ? 'hsl(var(--primary))' : 'hsl(var(--accent))';
  const woodColor = '#4a2c2a';
  const glassColor = 'hsl(var(--foreground) / 0.1)';
  const glassHighlight = 'hsl(var(--foreground) / 0.9)';

  // Dimensions
  const width = 250;
  const height = 350;
  const topBaseY = 30;
  const bottomBaseY = height - 30;
  const pillarTopY = topBaseY + 20;
  const pillarBottomY = bottomBaseY - 20;

  const glassTopY = topBaseY + 5;
  const glassBottomY = bottomBaseY - 5;
  const glassWidth = width * 0.6;
  const glassX = (width - glassWidth) / 2;
  const neckY = height / 2;

  const sandAreaHeight = (neckY - glassTopY - 20);
  const topSandY = glassTopY + 20 + (sandAreaHeight * progress);
  const topSandHeight = sandAreaHeight * (1 - progress);

  const bottomSandMaxHeight = sandAreaHeight;
  const bottomSandCurrentHeight = bottomSandMaxHeight * progress;
  const bottomSandYStart = neckY + 10;
  const bottomSandBaseY = glassBottomY - 20;

  const bottomSandPath = `
    M ${glassX + 5}, ${bottomSandBaseY}
    L ${glassX + glassWidth - 5}, ${bottomSandBaseY}
    L ${glassX + glassWidth - 5}, ${bottomSandBaseY - bottomSandCurrentHeight * 0.95}
    Q ${width / 2}, ${bottomSandBaseY - bottomSandCurrentHeight * 1.2}, ${glassX + 5}, ${bottomSandBaseY - bottomSandCurrentHeight * 0.95}
    Z
  `;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <clipPath id="top-bulb-clip-realistic">
          <path d={`
            M ${glassX},${glassTopY}
            C ${glassX - 20},${glassTopY + 50} ${glassX + glassWidth + 20},${glassTopY + 50} ${glassX + glassWidth},${glassTopY}
            L ${glassX + glassWidth},${neckY}
            L ${glassX},${neckY}
            Z
          `} />
        </clipPath>
        <clipPath id="bottom-bulb-clip-realistic">
           <path d={`
            M ${glassX},${neckY}
            L ${glassX + glassWidth},${neckY}
            L ${glassX + glassWidth},${glassBottomY}
            C ${glassX + glassWidth + 20},${glassBottomY - 50} ${glassX-20},${glassBottomY - 50} ${glassX},${glassBottomY}
            Z
          `} />
        </clipPath>
      </defs>

      {/* Wooden Frame */}
      <rect x="0" y="0" width={width} height={topBaseY} fill={woodColor} rx="5" />
      <rect x="10" y="10" width={width-20} height={topBaseY-5} fill="#6b4226" rx="5" />
      <rect x="0" y={bottomBaseY} width={width} height={30} fill={woodColor} rx="5"/>
      <rect x="10" y={bottomBaseY} width={width-20} height={20} fill="#6b4226" rx="5" />
      
      {/* Pillars */}
      <rect x="30" y={pillarTopY} width="20" height={pillarBottomY - pillarTopY} fill={woodColor} />
      <circle cx="40" cy={pillarTopY + 20} r="12" fill={woodColor} />
      <circle cx="40" cy={pillarBottomY - 20} r="12" fill={woodColor} />
      <rect x={width - 50} y={pillarTopY} width="20" height={pillarBottomY - pillarTopY} fill={woodColor} />
      <circle cx={width - 40} cy={pillarTopY + 20} r="12" fill={woodColor} />
      <circle cx={width - 40} cy={pillarBottomY - 20} r="12" fill={woodColor} />


      {/* Glass Bulb */}
      <path d={`
        M ${glassX},${glassTopY}
        C ${glassX - 20},${glassTopY + 50} ${glassX + glassWidth + 20},${glassTopY + 50} ${glassX + glassWidth},${glassTopY}
        L ${glassX + glassWidth},${neckY}
        L ${glassX},${neckY}
        Z
        M ${glassX},${neckY}
        L ${glassX + glassWidth},${neckY}
        L ${glassX + glassWidth},${glassBottomY}
        C ${glassX + glassWidth + 20},${glassBottomY - 50} ${glassX-20},${glassBottomY - 50} ${glassX},${glassBottomY}
        Z
      `} fill={glassColor} stroke={glassHighlight} strokeWidth="2" />

      {/* Sand */}
      <g clipPath="url(#top-bulb-clip-realistic)">
        <rect
          x={glassX + 5}
          y={topSandY}
          width={glassWidth - 10}
          height={topSandHeight}
          fill={sandColor}
          style={{ transition: 'y 0.5s linear, height 0.5s linear' }}
        />
      </g>
      
      <g clipPath="url(#bottom-bulb-clip-realistic)">
        <path d={bottomSandPath} fill={sandColor} style={{ transition: 'd 0.5s linear' }} />
      </g>
      
      {/* Falling Sand Stream */}
      {progress < 1 && progress > 0.001 && isActive && (
        <line
          x1={width / 2}
          y1={neckY - 5}
          x2={width / 2}
          y2={bottomSandBaseY - bottomSandCurrentHeight}
          stroke={sandColor}
          strokeWidth="2"
        />
      )}

       {/* Glass Highlight */}
      <path d={`M ${glassX + 15} ${glassTopY + 15} Q ${glassX + 30} ${neckY}, ${glassX + 15} ${glassBottomY - 15}`} fill="none" stroke="white" strokeOpacity="0.3" strokeWidth="3" />

    </svg>
  );
};

export default Hourglass;
