// Lista de efeitos do vídeo Rota 06 para a mistura no FFmpeg.
import { writeFileSync } from "fs";
import { L, SONS } from "../src/rota06/linha";
writeFileSync(process.argv[2], JSON.stringify({ duracao: L.DURACAO, sons: SONS }, null, 1));
console.log(SONS.length, "efeitos");
