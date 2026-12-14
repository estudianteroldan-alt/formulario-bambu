import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const envLocalPath = path.join(process.cwd(), ".env.local");

if (!fs.existsSync(envLocalPath)) {
  console.error(
    "No se encontró .env.local. Ejecuta primero: npx.cmd vercel env pull .env.local"
  );
  process.exit(1);
}

const content = fs.readFileSync(envLocalPath, "utf8");
const match = content.match(/^DATABASE_URL="?([^"\r\n]+)"?/m);

if (!match || !match[1]) {
  console.error(
    "No se encontró DATABASE_URL dentro de .env.local. Ejecuta: npx.cmd vercel env pull .env.local"
  );
  process.exit(1);
}

console.log("Abriendo Prisma Studio conectado a Neon (base de datos en la nube)...");
const child = spawn("cmd.exe", ["/c", "npx.cmd", "prisma", "studio"], {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_URL: match[1],
  },
});

child.on("exit", (code) => process.exit(code ?? 0));
