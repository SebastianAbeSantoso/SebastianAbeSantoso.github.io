// typeperf reports a separate value per process for each GPU engine.
// Combine matching physical engines first. Two different engines can work
// simultaneously, so their percentages should never be added together.
export function busiestEngine(output) {
  // typeperf may use quoted comma-separated output when writing to a pipe.
  const rows = output
    .replaceAll('\0', '')
    .split(/\r?\n/)
    .map((line) => {
      if (line.includes('\t'))
        return line.split('\t').map((v) => v.trim().replace(/^"|"$/g, ''))
      return Array.from(line.matchAll(/"([^"]*)"/g), (m) => m[1])
    })
    .filter((row) => row.length > 1)
  const n = rows.findIndex((row) =>
    row.some((s) => /_luid_.+_phys_\d+_eng_\d+_/i.test(s)),
  )
  if (n < 0 || !rows[n + 1]) return null
  const totals = new Map()
  for (let i = 1; i < rows[n].length; i++) {
    const key = rows[n][i].match(
      /_(luid_[a-f0-9x]+_[a-f0-9x]+_phys_\d+_eng_\d+)_/i,
    )?.[1]
    const field = rows[n + 1][i]?.replace(',', '.')
    if (!key || !field) continue
    const value = Number(field)
    if (Number.isFinite(value) && value >= 0)
      totals.set(key, (totals.get(key) ?? 0) + value)
  }
  return totals.size ? Math.min(100, Math.max(...totals.values())) : null
}
