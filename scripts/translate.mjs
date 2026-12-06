import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const localesDir = path.join(__dirname, "..", "src", "i18n", "locales")

const LANG_CODES = { si: "si-LK", ta: "ta-IN" }

const target = process.argv[2]
const force = process.argv.includes("--force")
const email = process.env.MYMEMORY_EMAIL

if (!target || target.startsWith("--")) {
  console.log(
    "Usage: node scripts/translate.mjs <language-code>   e.g. si | ta",
  )
  process.exit(1)
}

const targetCode = LANG_CODES[target] ?? target

class QuotaError extends Error {}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const decodeEntities = (text) =>
  text
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")

const protect = (text) => {
  const placeholders = []
  const safe = text.replace(/\{\{\s*[\w.]+\s*\}\}/g, (match) => {
    const token = String(90001 + placeholders.length)
    placeholders.push({ token, match })
    return token
  })
  return { safe, placeholders }
}

const restore = (text, placeholders) => {
  let result = text
  for (const { token, match } of placeholders) {
    if (!result.includes(token)) return null
    result = result.split(token).join(match)
  }
  return result
}

const callApi = async (text) => {
  const params = new URLSearchParams({ q: text, langpair: `en|${targetCode}` })
  if (email) params.set("de", email)

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(
        `https://api.mymemory.translated.net/get?${params}`,
      )
      const data = await response.json()
      const translated = data?.responseData?.translatedText ?? ""

      if (
        /MYMEMORY WARNING/i.test(translated) ||
        Number(data?.responseStatus) === 429
      ) {
        throw new QuotaError("Daily free limit reached")
      }
      if (Number(data?.responseStatus) !== 200 || !translated) {
        throw new Error(data?.responseDetails || `HTTP ${response.status}`)
      }
      return {
        text: decodeEntities(translated),
        match: Number(data.responseData.match),
      }
    } catch (error) {
      if (error instanceof QuotaError || attempt === 3) throw error
      await sleep(1500 * attempt)
    }
  }
}

const translateValue = async (value) => {
  const lines = value.split("\n")
  const out = []
  let lowest = 1

  for (const line of lines) {
    if (!line.trim()) {
      out.push(line)
      continue
    }
    const { safe, placeholders } = protect(line)
    const { text, match } = await callApi(safe)
    const restored = restore(text, placeholders)
    if (restored === null) throw new Error("placeholder lost in translation")
    out.push(restored)
    lowest = Math.min(lowest, Number.isNaN(match) ? 0.5 : match)
  }
  return { text: out.join("\n"), match: lowest }
}

const readJson = (file) =>
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {}

const enFile = path.join(localesDir, "en.json")
const targetFile = path.join(localesDir, `${target}.json`)

const en = readJson(enFile)
const existing = force ? {} : readJson(targetFile)
const keys = Object.keys(en)
const todo = keys.filter((key) => !existing[key])

const save = (dictionary) => {
  const ordered = {}
  for (const key of keys) {
    if (dictionary[key]) ordered[key] = dictionary[key]
  }
  fs.writeFileSync(targetFile, JSON.stringify(ordered, null, 2) + "\n", "utf8")
}

console.log(
  `Target: ${target} (${targetCode}) · ${keys.length} keys · ${todo.length} to translate`,
)

const result = { ...existing }
let done = 0
let failed = 0

try {
  for (const key of todo) {
    done++
    try {
      const { text, match } = await translateValue(en[key])
      result[key] = text
      const flag = match < 0.6 ? "  ⚠ low confidence, please review" : ""
      console.log(
        `[${done}/${todo.length}] ${key}\n    ${en[key].replace(/\n/g, " ")}\n    → ${text.replace(/\n/g, " ")}${flag}`,
      )
    } catch (error) {
      if (error instanceof QuotaError) throw error
      failed++
      console.log(
        `[${done}/${todo.length}] ${key}  ✗ skipped (${error.message}), English will be used`,
      )
    }
    if (done % 10 === 0) save(result)
    await sleep(350)
  }
  save(result)
  console.log(
    `\nDone. Saved to ${path.relative(process.cwd(), targetFile)}${failed ? ` (${failed} skipped)` : ""}`,
  )
} catch (error) {
  save(result)
  if (error instanceof QuotaError) {
    console.log("\nThe free daily limit is finished. Progress was saved.")
    console.log(
      "Run the same command again tomorrow, or set MYMEMORY_EMAIL to get a bigger limit.",
    )
    process.exit(2)
  }
  throw error
}
