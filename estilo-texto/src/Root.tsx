import { Composition } from "remotion";
import { DURACAO_SEG, EstiloTexto } from "./Composition";
import { RotaSalario, SALARIO_2000, DURACAO_SALARIO } from "./rota/RotaSalario";
import { Rota01, DURACAO as DURACAO_R01 } from "./rota01/Rota01";
import { Rota02, DURACAO as DURACAO_R02 } from "./rota02/Rota02";
import { Rota03, DURACAO as DURACAO_R03 } from "./rota03/Rota03";
import { Rota04, DURACAO as DURACAO_R04 } from "./rota04/Rota04";
import { Rota05, DURACAO as DURACAO_R05 } from "./rota05/Rota05";
import { Rota06, DURACAO as DURACAO_R06 } from "./rota06/Rota06";
import { Rota07, DURACAO as DURACAO_R07 } from "./rota07/Rota07";
import { Rota08, DURACAO as DURACAO_R08 } from "./rota08/Rota08";
import { PreviaPersonagem, DURACAO as DURACAO_PREVIA } from "./personagem/PreviaPersonagem";
import { FrutasShort, DURACAO as DURACAO_FRUTAS } from "./frutas/FrutasShort";
import { Rota08b, DURACAO as DURACAO_R08B } from "./rota08b/Rota08b";
import { Connect02, DURACAO as DURACAO_C02 } from "./connect02/Connect02";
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
      <Composition
        id="RotaSalario2000"
        component={RotaSalario}
        durationInFrames={DURACAO_SALARIO * 30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ...SALARIO_2000, preview: true }}
      />
      <Composition
        id="Rota01"
        component={Rota01}
        durationInFrames={Math.round(DURACAO_R01 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="Rota02"
        component={Rota02}
        durationInFrames={Math.round(DURACAO_R02 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="Rota03"
        component={Rota03}
        durationInFrames={Math.round(DURACAO_R03 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="Rota04"
        component={Rota04}
        durationInFrames={Math.round(DURACAO_R04 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="Rota05"
        component={Rota05}
        durationInFrames={Math.round(DURACAO_R05 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="Rota06"
        component={Rota06}
        durationInFrames={Math.round(DURACAO_R06 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="Rota07"
        component={Rota07}
        durationInFrames={Math.round(DURACAO_R07 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="Rota08"
        component={Rota08}
        durationInFrames={Math.round(DURACAO_R08 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="Rota08b"
        component={Rota08b}
        durationInFrames={Math.round(DURACAO_R08B * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
      <Composition
        id="FrutasShort"
        component={FrutasShort}
        durationInFrames={Math.round(DURACAO_FRUTAS * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PreviaPersonagem"
        component={PreviaPersonagem}
        durationInFrames={Math.round(DURACAO_PREVIA * 30)}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Connect02"
        component={Connect02}
        durationInFrames={Math.round(DURACAO_C02 * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ preview: true }}
      />
    </>
  );
};
