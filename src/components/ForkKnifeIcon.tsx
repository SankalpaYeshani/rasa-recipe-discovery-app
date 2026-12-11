import React from "react";
import Svg, { Path } from "react-native-svg";

interface ForkKnifeIconProps {
  color: string;
  size?: number;
}

export default function ForkKnifeIcon({
  color,
  size = 24,
}: ForkKnifeIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M4.5 2v6m3-6v6m3-6v6M4.5 8h6m-3 0v14"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M18.5 2v20M18.5 2c-2.2 2.4-4 6.2-4 9.1 0 1.8 1.4 3.1 4 3.1"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
