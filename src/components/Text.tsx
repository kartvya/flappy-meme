import React from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
} from "react-native";
import Colors from "../constants/color";
import { FontFamilies, Typography, TypographyVariant } from "../constants/typography";

type FontType =
  | "Regular"

interface CustomTextProps extends TextProps {
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
  fontType?: FontType;
  color?: string;
  fontSize?: number;
  variant?: TypographyVariant;
}

export const ThemedText: React.FC<CustomTextProps> = ({
  children,
  style,
  numberOfLines,
  fontType = "Regular",
  color,
  fontSize,
  variant,
  ...props
}) => {
  const typographyStyle = variant ? Typography[variant] : null;

  let fontFamily = typographyStyle?.fontFamily || FontFamilies.bodyRegular;

  let finalFontSize: number;
  if (typographyStyle) {
    finalFontSize = typographyStyle.fontSize;
  } else if (fontSize) {
    finalFontSize = fontSize;
  } else {
    finalFontSize = 16;
  }

  // Build text style
  const textStyle: TextStyle = {
    color: color || Colors.base[950],
    fontFamily,
    fontSize: finalFontSize,
  };

  if (typographyStyle) {
    if (typographyStyle.lineHeight) {
      textStyle.lineHeight = typographyStyle.lineHeight
    }
    if (typographyStyle.letterSpacing !== undefined) {
      textStyle.letterSpacing = typographyStyle.letterSpacing;
    }
    if (typographyStyle.fontWeight) {
      textStyle.fontWeight = typographyStyle.fontWeight;
    }
  }

  return (
    <Text
      numberOfLines={numberOfLines}
      style={[styles.text, textStyle, style]}
      {...props}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: FontFamilies.bodyRegular,
    color: Colors.base[950],
  },
});
