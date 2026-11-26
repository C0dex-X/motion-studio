import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { RoundedBox } from "@react-three/drei";

type Props = { title: string; accent: string };

// Every value derives from useCurrentFrame() — never useFrame() or clocks —
// so frames render deterministically in parallel.
const Product: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 200 } });
  return (
    <group position={[0, interpolate(rise, [0, 1], [-0.6, 0]), 0]} rotation={[0.25, frame * 0.025, 0]}>
      <RoundedBox args={[1.6, 1.6, 1.6]} radius={0.18} smoothness={6}>
        <meshStandardMaterial color={accent} metalness={0.8} roughness={0.25} />
      </RoundedBox>
    </group>
  );
};

export const StudioTest3D: React.FC<Props> = ({ title, accent }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const titleOpacity = interpolate(frame, [20, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const titleY = interpolate(frame, [20, 45], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ backgroundColor: "#07080b" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.4, 5], fov: 35 }}>
        <ambientLight intensity={0.2} />
        <directionalLight position={[4, 5, 4]} intensity={3} color="#fff4e0" />
        <directionalLight position={[-5, 2, -4]} intensity={2} color="#6fa8ff" />
        <Product accent={accent} />
      </ThreeCanvas>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 110 }}>
        <div style={{ color: "#f4f1ea", fontFamily: "Helvetica Neue, Arial, sans-serif", fontSize: 72, fontWeight: 700, letterSpacing: "-0.03em", opacity: titleOpacity, transform: `translateY(${titleY}px)` }}>
          {title}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
