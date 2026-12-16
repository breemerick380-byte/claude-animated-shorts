// Lista de efeitos do vídeo Rota 08 (Desafio 52 semanas) para a mistura no FFmpeg.
import { writeFileSync } from "fs";
import { DURACAO, SONS } from "../src/rota08b/linha";
writeFileSync(process.argv[2], JSON.stringify({ duracao: DURACAO, sons: SONS }, null, 1));
console.log(SONS.length, "efeitos");
