import { Composition } from "remotion";
import { BonecoCena } from "./BonecoCena";
import { Teste } from "./Teste";

export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Composition
      id="Boneco"
      component={BonecoCena}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={150}
    />
    <Composition
      id="Teste"
      component={Teste}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
    />
    </>
  );
};
