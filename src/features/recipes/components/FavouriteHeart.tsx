import React from "react";
import Svg, { Path } from "react-native-svg";

interface FavouriteHeartProps {
  isFavourite: boolean;
  size?: number;
}

export default function FavouriteHeart({
  isFavourite,
  size = 20,
}: FavouriteHeartProps) {
  // Use the same heart shape for both favourite states.
  const heartColor = isFavourite ? "#EF493D" : "#34251F";

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
    >
      <Path
        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
        fill={isFavourite ? "#EF493D" : "none"}
        stroke={heartColor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}