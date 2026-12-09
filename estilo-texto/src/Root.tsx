import { Composition } from "remotion";
import { DURACAO_SEG, EstiloTexto } from "./Composition";
import { Connect01, DURACAO as DURACAO_C01 } from "./connect01/Connect01";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EstiloTexto"
        component={EstiloTexto}
        durationInFrames={Math.round(DURACAO_SEG * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Connect01"
        component={Connect01}
        durationInFrames={Math.round(DURACAO_C01 * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
