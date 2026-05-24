import React from 'react';
import { Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { fonts, palette } from '../lib/theme';

type Variant =
  | 'display' // Fraunces, hero greetings & verse
  | 'displayItalic' // emphasis
  | 'body' // Spectral
  | 'bodySoft' // Spectral, dimmed
  | 'devanagari'; // Tiro Devanagari Hindi

interface KrishnaTextProps extends TextProps {
  readonly variant?: Variant;
  readonly size?: number;
  readonly color?: string;
  readonly weight?: TextStyle['fontWeight'];
}

const fontFor: Record<Variant, string> = {
  display: fonts.display,
  displayItalic: fonts.displayItalic,
  body: fonts.body,
  bodySoft: fonts.body,
  devanagari: fonts.devanagari,
};

export function Text({
  variant = 'body',
  size,
  color,
  weight,
  style,
  ...rest
}: KrishnaTextProps): React.ReactElement {
  const resolvedColor =
    color ?? (variant === 'bodySoft' ? palette.inkSoft : palette.ink);

  return (
    <RNText
      {...rest}
      style={[
        {
          color: resolvedColor,
          fontFamily: fontFor[variant],
          fontSize: size ?? 16,
          fontStyle: variant === 'displayItalic' ? 'italic' : 'normal',
          fontWeight: weight,
        },
        style,
      ]}
    />
  );
}
