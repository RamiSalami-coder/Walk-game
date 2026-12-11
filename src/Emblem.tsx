import Svg, { Path, Circle, G, Line, Rect } from "react-native-svg";
export default function Emblem() {
  return (
    <Svg
      width="100%"
      height={210}
      viewBox="0 0 400 210"
      preserveAspectRatio="xMidYMid slice"
    >
      <Rect width="400" height="210" fill="#263423" />
      <G fill="none" stroke="#475c3c" strokeWidth={1}>
        {Array.from({ length: 22 }, (_, i) => (
          <Path
            key={i}
            d={`M ${-170 + i * 10} -20 Q ${85 + i * 6} 75 ${-10 + i * 9} 92 T ${-65 + i * 9} 240 M ${208 + i * 11} -10 Q ${350 + i * 7} 45 ${250 + i * 8} 132 T ${170 + i * 12} 230`}
          />
        ))}
      </G>
      <G transform="translate(200 105) rotate(22)">
        <Circle r="81" fill="#162218" stroke="#a9ca83" />
        <Circle r="73" fill="none" stroke="#657e52" />
        {Array.from({ length: 40 }, (_, i) => (
          <Line
            key={i}
            x1="0"
            y1="-70"
            x2="0"
            y2={i % 5 ? -66 : -60}
            stroke="#b5d993"
            transform={`rotate(${i * 9})`}
          />
        ))}
        <Path d="M0 -58 L19 7 L0 0 L-19 7 Z" fill="#d1ff77" />
        <Path d="M0 58 L-19 -7 L0 0 L19 -7 Z" fill="#728565" />
        <Circle r="5" fill="#fff7d4" />
      </G>
    </Svg>
  );
}
