import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Lightweight inline SVG icons. Avoids the @expo/vector-icons asset chain.
 *   home    = hearth/house
 *   chat    = speech bubble
 *   call    = flute / wave (hero)
 *   gallery = darshan / image
 *   memory  = lotus / heart
 */

export type TabIconName = 'home' | 'chat' | 'call' | 'gallery' | 'memory';

export interface TabIconProps {
  readonly name: TabIconName;
  readonly size: number;
  readonly color: string;
}

export function TabIcon({ name, size, color }: TabIconProps): React.ReactElement {
  switch (name) {
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'chat':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 4V7a2 2 0 0 1 2-2z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'call':
      // flute + a soft wave underneath
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 6.5 19 4.5"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <Circle cx={9} cy={6.2} r={0.8} fill={color} />
          <Circle cx={12} cy={5.7} r={0.8} fill={color} />
          <Circle cx={15} cy={5.2} r={0.8} fill={color} />
          <Path
            d="M3 16c2-2 3-2 5 0s3 2 5 0 3-2 5 0 3 2 3 2"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'gallery':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 5h16v14H4z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Circle cx={9} cy={10} r={1.4} stroke={color} strokeWidth={1.4} />
          <Path
            d="m4 17 5-5 5 5 3-3 3 3"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'memory':
      // lotus
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 19c-5 0-8-3-8-3 1-2 4-3 8-3s7 1 8 3c0 0-3 3-8 3z"
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path
            d="M12 13V6m-3 7c-1-3 0-6 3-7 3 1 4 4 3 7"
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );
  }
}
