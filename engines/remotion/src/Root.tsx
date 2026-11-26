import { Composition } from "remotion";
import { StudioTest3D } from "./StudioTest3D";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StudioTest3D"
        component={StudioTest3D}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ title: "MOTION STUDIO", accent: "#c9a25c" }}
      />
    </>
  );
};
