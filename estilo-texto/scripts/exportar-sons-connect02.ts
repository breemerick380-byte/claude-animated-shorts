// Lista de efeitos do criativo Connect 02 para a mistura no FFmpeg.
import { writeFileSync } from "fs";
import { DURACAO, SONS } from "../src/connect02/tempo";
writeFileSync(process.argv[2], JSON.stringify({ duracao: DURACAO, sons: SONS }, null, 1));
console.log(SONS.length, "efeitos");
