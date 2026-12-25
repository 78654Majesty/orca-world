import { useEffect, useId, useMemo, useRef, useState } from 'react'

export interface PixelSelectOption {
  value: string
  label: string
}

export interface PixelSelectGroup {
  label: string
  options: PixelSelectOption[]
}

export interface PixelSelectProps {
  value: string
  onChange: (value: string) => void
  options?: PixelSelectOption[]
  groups?: PixelSelectGroup[]
  ariaLabel: string
  className?: string
  placeholder?: string
}

interface FlatItem {
  value: string
  label: string
  groupLabel?: string
}

/**
 * Accessible custom 8-bit pixel dropdown menu (`role="combobox"` / `listbox`).
 * Supports flat or grouped options, Up/Down/Enter/Escape keyboard navigation,
 * outside-click dismissal, and Light Parchment / Dark Dungeon themes without native OS menus.
 */
export function PixelSelect({
  value,
  onChange,
  options,
  groups,
  ariaLabel,
  className = '',
  placeholder = ''
}: PixelSelectProps) {
  const [open, setOpen] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState(0)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const listboxId = useId()

  const flatItems = useMemo<FlatItem[]>(() => {
    const out: FlatItem[] = []
    for (const opt of options ?? []) {
      out.push({ value: opt.value, label: opt.label })
    }
    for (const grp of groups ?? []) {
      for (const opt of grp.options) {
        out.push({ value: opt.value, label: opt.label, groupLabel: grp.label })
      }
    }
    return out
  }, [options, groups])

  const selectedItem = flatItems.find((item) => item.value === value)
  const selectedIdx = flatItems.findIndex((item) => item.value === value)

  useEffect(() => {
    if (!open) return
    setHighlightIdx(selectedIdx >= 0 ? selectedIdx : 0)
  }, [open, selectedIdx])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const commit = (nextVal: string) => {
    onChange(nextVal)
    setOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) {
        setOpen(true)
      } else if (flatItems.length > 0) {
        setHighlightIdx((i) => (i + 1) % flatItems.length)
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) {
        setOpen(true)
      } else if (flatItems.length > 0) {
        setHighlightIdx((i) => (i - 1 + flatItems.length) % flatItems.length)
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!open) {
        setOpen(true)
      } else if (flatItems[highlightIdx]) {
        commit(flatItems[highlightIdx].value)
      }
    } else if (e.key === 'Escape' && open) {
      e.preventDefault()
      setOpen(false)
    }
  }

  let runningIdx = 0

  return (
    <div ref={rootRef} className={`tw-px-select ${open ? 'open' : ''} ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        className="tw-px-select-trigger"
        title={selectedItem?.label || placeholder}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
      >
        <span className="tw-px-select-value">{selectedItem?.label || placeholder}</span>
        <span className="tw-px-select-arrow tw-px-font" aria-hidden="true">
          {open ? '▲' : '▼'}
        </span>
      </button>

      {open ? (
        <div id={listboxId} role="listbox" aria-label={ariaLabel} className="tw-px-select-menu">
          {(options ?? []).map((opt) => {
            const idx = runningIdx++
            const isSelected = opt.value === value
            const isActive = idx === highlightIdx
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`tw-px-select-opt ${isSelected ? 'selected' : ''} ${isActive ? 'highlighted' : ''}`}
                onMouseEnter={() => setHighlightIdx(idx)}
                onClick={() => commit(opt.value)}
              >
                <span className="tw-px-select-mark" aria-hidden="true">
                  {isSelected ? '▶' : ''}
                </span>
                <span className="tw-px-select-opt-lbl">{opt.label}</span>
              </button>
            )
          })}

          {(groups ?? []).map((grp) =>
            grp.options.length === 0 ? null : (
              <div key={grp.label} className="tw-px-select-group" role="group" aria-label={grp.label}>
                <div className="tw-px-select-group-lbl tw-px-font">{grp.label}</div>
                {grp.options.map((opt) => {
                  const idx = runningIdx++
                  const isSelected = opt.value === value
                  const isActive = idx === highlightIdx
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`tw-px-select-opt ${isSelected ? 'selected' : ''} ${isActive ? 'highlighted' : ''}`}
                      onMouseEnter={() => setHighlightIdx(idx)}
                      onClick={() => commit(opt.value)}
                    >
                      <span className="tw-px-select-mark" aria-hidden="true">
                        {isSelected ? '▶' : ''}
                      </span>
                      <span className="tw-px-select-opt-lbl">{opt.label}</span>
                    </button>
                  )
                })}
              </div>
            )
          )}
        </div>
      ) : null}
    </div>
  )
}
