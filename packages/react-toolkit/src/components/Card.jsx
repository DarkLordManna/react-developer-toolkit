import { themeStyle } from "./cardThemes.js";

export function Card({
  theme,
  border,
  shadow,
  padding,
  fontSize,
  width,
  height,
  bgColor,
  glassTint,
  relative,
  className,
  children,
  ref,
}) {
  const style = {
    ...themeStyle(theme, { bgColor, border, shadow, glassTint }),
    ...(padding && { padding }),
    ...(fontSize && { fontSize }),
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
