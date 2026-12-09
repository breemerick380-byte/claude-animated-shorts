import { Composition } from "remotion";
import { DURACAO_SEG, EstiloTexto } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="EstiloTexto"
      component={EstiloTexto}
      durationInFrames={Math.round(DURACAO_SEG * 30)}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
