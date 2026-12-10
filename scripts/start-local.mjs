import { spawn } from "node:child_process";
import net from "node:net";

const DB_PORT = 51214;
const DB_NAME = "formulario-bambu";

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.once("connect", () => {
      socket.end();
      resolve(true);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function waitForPort(port, host = "127.0.0.1", timeoutMs = 30000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = async () => {
      if (await isPortOpen(port, host)) {
        resolve();
        return;
      }
      if (Date.now() - start >= timeoutMs) {
        reject(new Error(`Tiempo de espera agotado para el puerto ${port}`));
        return;
      }
      setTimeout(attempt, 500);
    };
    attempt();
  });
}

function runSyncCommand(args) {
  return new Promise((resolve, reject) => {
    const child = spawn("cmd.exe", ["/c", ...args], {
      stdio: "inherit",
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Comando "${args.join(" ")}" terminó con código ${code}`));
    });
    child.on("error", reject);
  });
}

async function main() {
  let dbProc = null;
  const alreadyRunning = await isPortOpen(DB_PORT);

  if (alreadyRunning) {
    console.log(`1/3 PostgreSQL local ya estaba activo en el puerto ${DB_PORT}.`);
  } else {
    console.log("1/3 Iniciando servidor PostgreSQL local (Prisma Postgres)...");
    dbProc = spawn(
      "cmd.exe",
      ["/c", "npx.cmd", "prisma", "dev", "-n", DB_NAME, "-P", String(DB_PORT)],
      { stdio: ["ignore", "pipe", "pipe"] }
    );

    dbProc.stderr.on("data", (chunk) => {
      const text = chunk.toString();
      if (text.toLowerCase().includes("error")) {
        process.stderr.write(text);
      }
    });

    await waitForPort(DB_PORT);
    console.log(`PostgreSQL local activo en puerto ${DB_PORT}.`);
  }

  const cleanup = () => {
    if (dbProc && !dbProc.killed) {
      dbProc.kill();
    }
  };
  process.on("SIGINT", () => {
    cleanup();
    process.exit(0);
  });
  process.on("SIGTERM", () => {
    cleanup();
    process.exit(0);
  });

  console.log("2/3 Verificando sincronización de tablas con Prisma...");
  await runSyncCommand(["npx.cmd", "prisma", "db", "push", "--skip-generate"]);

  console.log("3/3 Iniciando servidor Next.js en http://localhost:3000 ...");
  const nextProc = spawn("cmd.exe", ["/c", "npx.cmd", "next", "dev"], {
    stdio: "inherit",
  });

  nextProc.on("exit", (code) => {
    cleanup();
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error("Error al iniciar entorno local:", err.message);
  process.exit(1);
});
