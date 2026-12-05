import fs from "fs";
import path from "path";
import { generateWardHealthMethodologyMarkdown } from "../config/wardHealth.config";

const outputPath = path.resolve(__dirname, "../../../docs/ward-health-methodology.md");
const markdown = generateWardHealthMethodologyMarkdown();

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, markdown, "utf8");
console.log(`Generated ${outputPath}`);
