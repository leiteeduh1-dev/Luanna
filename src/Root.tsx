import { Composition } from "remotion";
import { BonecoCena } from "./BonecoCena";
import { Teste } from "./Teste";
import { LP_FPS, LP_FRAMES, LuannaPromo } from "./LuannaPromo";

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
    <Composition
      id="Luanna-Canecas2X"
      component={LuannaPromo}
      width={1080}
      height={1920}
      fps={LP_FPS}
      durationInFrames={LP_FRAMES}
    />
    </>
  );
};
