// Lista de efeitos da prévia do personagem para a mistura no FFmpeg.
import { writeFileSync } from "fs";
import { DURACAO, SONS } from "../src/personagem/PreviaPersonagem";
writeFileSync(process.argv[2], JSON.stringify({ duracao: DURACAO, sons: SONS }, null, 1));
console.log(SONS.length, "efeitos");
