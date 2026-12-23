import { readFileSync } from "node:fs";
import { compile } from "tailwindcss";

const web = new URL("./Web/", import.meta.url);
const input = readFileSync(new URL("style.css", web), "utf8");
const compiler = await compile(input, {
  async loadStylesheet(id, base) {
    const path = id === "tailwindcss/theme.css"
      ? new URL(import.meta.resolve("tailwindcss/theme.css"))
      : /^\.\/(tokens|ui)\/[a-z-]+\.css$/.test(id) && new URL(id, web);
    if (!path) throw Error("Unexpected stylesheet");
    return { path: path.pathname, base, content: readFileSync(path, "utf8") };
  },
});
process.stdout.write(compiler.build([]));
