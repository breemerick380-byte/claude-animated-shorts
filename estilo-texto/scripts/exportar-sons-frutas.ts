// Lista de efeitos do Short das frutas para a mistura no FFmpeg.
import { writeFileSync } from "fs";
import { DURACAO, SONS } from "../src/frutas/FrutasShort";
writeFileSync(process.argv[2], JSON.stringify({ duracao: DURACAO, sons: SONS }, null, 1));
console.log(SONS.length, "efeitos");
