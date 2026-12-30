// Both suites at once, each with its own shop and database.
import { spawn } from "node:child_process";
const codes = await Promise.all(["shop", "admin"].map((n) => new Promise((done) => spawn(process.execPath, [`tests/${n}.mjs`], { stdio: "inherit" }).once("exit", done))));
process.exit(codes.some(Boolean) ? 1 : 0);
