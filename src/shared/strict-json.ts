// Strict JSON sanitizer for Orca IPC (`panels.handle` / `panels.post`).
// Guarantees plain JSON-only values: strips undefined keys, converts NaN/Infinity to null,
// normalizes Date/Map/Set/BigInt/class instances into plain objects/arrays, and breaks cycles.

const MAX_DEPTH = 48

export function toStrictJson<T>(value: T): T {
  const seen = new WeakSet<object>()
  return sanitizeValue(value, seen, 0) as T
}

function sanitizeValue(value: unknown, seen: WeakSet<object>, depth: number): unknown {
  if (value === null || value === undefined) return null
  if (depth > MAX_DEPTH) return null

  const t = typeof value
  if (t === 'boolean' || t === 'string') return value
  if (t === 'number') return Number.isFinite(value) ? value : null
  if (t === 'bigint') return value.toString()
  if (t === 'function' || t === 'symbol') return null

  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.toISOString() : null
  }
  if (value instanceof RegExp) {
    return value.toString()
  }
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(value)) {
    return value.toString('utf8')
  }

  const obj = value as object
  if (seen.has(obj)) return null
  seen.add(obj)

  try {
    if (Array.isArray(value)) {
      const out: unknown[] = new Array(value.length)
      for (let i = 0; i < value.length; i++) {
        out[i] = sanitizeValue(value[i], seen, depth + 1)
      }
      return out
    }

    if (value instanceof Set) {
      const out: unknown[] = []
      for (const item of value) {
        out.push(sanitizeValue(item, seen, depth + 1))
      }
      return out
    }

    if (value instanceof Map) {
      const out: Record<string, unknown> = {}
      for (const [k, v] of value.entries()) {
        if (v === undefined || typeof v === 'function' || typeof v === 'symbol') continue
        out[String(k)] = sanitizeValue(v, seen, depth + 1)
      }
      return out
    }

    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined || typeof v === 'function' || typeof v === 'symbol') continue
      out[k] = sanitizeValue(v, seen, depth + 1)
    }
    return out
  } finally {
    seen.delete(obj)
  }
}
