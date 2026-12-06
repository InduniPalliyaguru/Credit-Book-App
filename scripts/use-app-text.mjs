import fs from "node:fs"
import path from "node:path"

const srcDir = path.join(process.cwd(), "src")
const APP_TEXT_IMPORT = 'import Text from "@/components/AppText"'
const IMPORT_RE = /import\s*\{([^}]*)\}\s*from\s*["']react-native["'][ \t]*;?/

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })

let changed = 0

for (const file of walk(srcDir)) {
  if (!file.endsWith(".tsx")) continue
  if (file.endsWith(path.join("components", "AppText.tsx"))) continue

  const source = fs.readFileSync(file, "utf8")
  if (source.includes(APP_TEXT_IMPORT)) continue

  const match = IMPORT_RE.exec(source)
  if (!match) continue

  const names = match[1]
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean)
  if (!names.includes("Text")) continue

  const rest = names.filter((name) => name !== "Text")
  const replacement =
    (rest.length ? `import { ${rest.join(", ")} } from "react-native"\n` : "") +
    APP_TEXT_IMPORT

  fs.writeFileSync(file, source.replace(match[0], replacement), "utf8")
  console.log("updated", path.relative(process.cwd(), file))
  changed++
}

console.log(`\n${changed} file(s) updated`)
