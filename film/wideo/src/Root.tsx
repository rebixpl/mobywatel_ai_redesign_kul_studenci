import { Composition } from "remotion";
import { Film, FPS, TOTAL } from "./Film";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Film" component={Film} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
    </>
  );
};
