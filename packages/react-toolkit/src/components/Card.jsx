import { themeStyle } from "./cardThemes.js";

export function Card({
  theme,
  border,
  shadow,
  padding,
  width,
  height,
  bgColor,
  glassTint,
  gradientFrom,
  gradientTo,
  borderColor,
  borderWidth,
  shadowColor,
  relative,
  className,
  children,
  ref,
}) {
  const style = {
    ...themeStyle(theme, {
      bgColor,
      border,
      borderColor,
      borderWidth,
      shadow,
      shadowColor,
      glassTint,
      gradientFrom,
      gradientTo,
    }),
    ...(padding && { padding }),
    fontFamily: "system-ui, sans-serif",
    ...(width && { width }),
    ...(height && { minHeight: height }),
    ...(relative && {
      position: "relative",
      overflow: "hidden",
      boxSizing: "border-box",
      // fall back to the 300px preview box only when the user set none
      ...(width ? {} : { width: 300 }),
      ...(height ? {} : { height: 420 }),
    }),
  };

  return (
    <div ref={ref} className={className} style={style}>
      {children || "Card content"}
    </div>
  );
}

export default Card;
