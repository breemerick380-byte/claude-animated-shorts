// Lista de efeitos do vídeo Rota 01 para a mistura no FFmpeg.
import { writeFileSync } from "fs";
import { DURACAO, SONS } from "../src/rota01/linha";
writeFileSync(process.argv[2], JSON.stringify({ duracao: DURACAO, sons: SONS }, null, 1));
console.log(SONS.length, "efeitos");
