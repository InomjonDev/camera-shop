import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, MotionConfig, motion, type Variants } from "motion/react"
import { CheckIcon, ChevronIcon } from "@/components/icons"

/* ------------------------------------------------------------------ */
/* Field shell — mono OSD label that lights up on focus               */
/* ------------------------------------------------------------------ */

type FieldProps = {
  label: string
  hint?: string
  required?: boolean
  className?: string
  children: ReactNode
}

export function Field({ label, hint, required, className = "", children }: FieldProps) {
  return (
    <label className={`group/field block ${className}`}>
      <span className="mb-1.5 flex items-baseline gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-muted transition-colors duration-150 group-focus-within/field:text-primary">
        {label}
        {required && <span className="text-accent">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-muted">{hint}</span>}
    </label>
  )
}

/* ------------------------------------------------------------------ */
/* Control shell — common field appearance                            */
/* ------------------------------------------------------------------ */

const control =
  "min-h-10 rounded-md border border-edge bg-surface-2/70 px-3 text-sm text-foreground " +
  "placeholder:text-muted/60 caret-primary outline-none transition-[border-color,background-color,box-shadow] duration-150 " +
  "hover:border-edge hover:bg-surface-2 " +
  "focus:border-primary/70 focus:bg-surface-2 " +
  "focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_rgba(56,189,248,0.16)]"

const full = `${control} w-full py-2`

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  unit?: string
}

export function TextInput({ unit, className = "", ...props }: TextInputProps) {
  if (!unit) return <input className={`${full} ${className}`} {...props} />
  return (
    <span className="relative block transition-colors duration-150 has-[:focus]:text-primary">
      <input className={`${full} pr-12 ${className}`} {...props} />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted/70">
        {unit}
      </span>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Select — custom listbox: identical rendering on every device       */
/* ------------------------------------------------------------------ */

export type SelectOption = { value: string; label: string; disabled?: boolean }

const OPTION_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  show: (i: number) => ({
    opacity: 1,
    transition: { delay: 0.03 + i * 0.022, duration: 0.12, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
  exit: { opacity: 0, transition: { duration: 0.08 } },
}

type SelectProps = {
  name?: string
  defaultValue?: string
  value?: string
  onChange?: (value: string) => void
  options: SelectOption[]
  ariaLabel?: string
  width?: "full" | "auto"
  className?: string
}

export function Select({
  name,
  defaultValue = "",
  value,
  onChange,
  options,
  ariaLabel,
  width = "full",
  className = "",
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const [internal, setInternal] = useState(defaultValue)
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState<{
    top: number
    left: number
    width: number
    openUp: boolean
  } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  const isControlled = value !== undefined
  const selected = isControlled ? (value ?? "") : internal
  const selectedOption = options.find((o) => o.value === selected)
  const enabled = options.filter((o) => !o.disabled)

  const indexOfOption = (val: string) => {
    const i = options.findIndex((o) => o.value === val && !o.disabled)
    return i < 0 ? options.findIndex((o) => !o.disabled) : i
  }

  const placePanel = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    const panelHeight = Math.min(options.length, 8) * 36 + 4
    const spaceBelow = window.innerHeight - rect.bottom - 8
    const spaceAbove = rect.top - 8
    const openUp = spaceBelow < panelHeight && spaceAbove > panelHeight
    const top = openUp ? rect.top - panelHeight : rect.bottom + 4
    setPos({ top, left: rect.left, width: rect.width, openUp })
  }, [options.length])

  const closeListbox = useCallback(() => setOpen(false), [])

  const select = (v: string) => {
    if (!isControlled) setInternal(v)
    onChange?.(v)
    closeListbox()
  }

  const openListbox = useCallback(() => {
    setActive(indexOfOption(selected))
    placePanel()
    setOpen(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placePanel, selected])

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault()
        if (!open) {
          openListbox()
          return
        }
        const dir = e.key === "ArrowDown" ? 1 : -1
        let next = active
        do {
          next = (next + dir + options.length) % options.length
        } while (options[next]?.disabled && next !== active)
        setActive(next)
        break
      }
      case "Home": {
        e.preventDefault()
        if (enabled.length) setActive(options.indexOf(enabled[0]))
        break
      }
      case "End": {
        e.preventDefault()
        if (enabled.length) setActive(options.indexOf(enabled[enabled.length - 1]))
        break
      }
      case "Enter":
      case " ": {
        e.preventDefault()
        if (!open) {
          openListbox()
        } else {
          const opt = options[active]
          if (opt && !opt.disabled) select(opt.value)
        }
        break
      }
      case "Escape": {
        e.preventDefault()
        closeListbox()
        break
      }
    }
  }

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node) && !listRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    window.addEventListener("pointerdown", onPointerDown)
    return () => window.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    let raf = 0
    const refresh = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(placePanel)
    }
    window.addEventListener("resize", refresh)
    window.addEventListener("scroll", refresh, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", refresh)
      window.removeEventListener("scroll", refresh, true)
    }
  }, [open, placePanel])

  useEffect(() => {
    if (!open) return
    listRef.current
      ?.querySelector('[data-selected="true"]')
      ?.scrollIntoView({ block: "nearest" })
  }, [open])

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="relative">
        <motion.button
          ref={buttonRef}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? `${listId}-opt-${active}` : undefined}
          aria-label={ariaLabel}
          onClick={() => (open ? closeListbox() : openListbox())}
          onKeyDown={onKeyDown}
          onBlur={closeListbox}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.1 }}
          className={`${control} flex items-center justify-between gap-2 py-2 pl-3 pr-2 text-left ${
            width === "full" ? "w-full" : "w-auto"
          } ${className}`}
        >
          <span className={`truncate ${selectedOption ? "" : "text-muted/70"}`}>
            {selectedOption ? selectedOption.label : "Select…"}
          </span>
          <motion.span
            initial={false}
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="shrink-0 text-muted/70"
          >
            <ChevronIcon className="h-3.5 w-3.5" />
          </motion.span>
        </motion.button>
        {name && <input type="hidden" name={name} value={selected} />}
        {pos &&
          createPortal(
            <AnimatePresence>
              {open && (
                <motion.div
                  className="fixed z-[65]"
                  initial={false}
                  animate={{ top: pos.top, left: pos.left, width: pos.width }}
                  transition={{ type: "spring", stiffness: 320, damping: 30, mass: 0.6 }}
                >
                  <motion.div
                    initial={
                      pos.openUp
                        ? { opacity: 0, scale: 0.95, y: 6 }
                        : { opacity: 0, scale: 0.95, y: -6 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.16, ease: [0.25, 0.1, 0.25, 1] }}
                    style={{ transformOrigin: pos.openUp ? "bottom right" : "top right" }}
                    className="overflow-hidden rounded-md border border-edge bg-surface shadow-[0_12px_32px_-8px_rgba(0,0,0,0.65)]"
                  >
                    <ul
                      ref={listRef}
                      id={listId}
                      role="listbox"
                      aria-label={ariaLabel}
                      className="max-h-[17.75rem] overflow-y-auto py-1"
                    >
                      {options.map((opt, i) => {
                        const isSelected = opt.value === selected
                        return (
                          <motion.li
                            key={opt.value}
                            id={`${listId}-opt-${i}`}
                            role="option"
                            aria-selected={isSelected}
                            data-selected={isSelected}
                            custom={i}
                            variants={OPTION_VARIANTS}
                            initial="hidden"
                            animate="show"
                            exit="exit"
                            onPointerDown={(e) => e.preventDefault()}
                            onClick={() => {
                              if (!opt.disabled) select(opt.value)
                            }}
                            onPointerMove={() => setActive(i)}
                            className={`relative cursor-pointer px-3 py-2 text-sm ${
                              opt.disabled ? "cursor-not-allowed" : ""
                            }`}
                          >
                            {active === i && (
                              <motion.span
                                layoutId={`${listId}-active`}
                                className="absolute inset-0 rounded-sm bg-primary/10"
                                transition={{ type: "spring", stiffness: 500, damping: 36 }}
                              />
                            )}
                            <span className="relative z-10 flex items-center justify-between gap-2">
                              <span
                                className={`truncate ${
                                  opt.disabled
                                    ? "opacity-40"
                                    : active === i
                                      ? "text-foreground"
                                      : isSelected
                                        ? "text-primary"
                                        : "text-foreground/85"
                                }`}
                              >
                                {opt.label}
                              </span>
                              {isSelected && (
                                <motion.span
                                  initial={{ scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 520,
                                    damping: 22,
                                    delay: 0.04 + i * 0.022,
                                  }}
                                  className="shrink-0"
                                >
                                  <CheckIcon className="h-3.5 w-3.5 text-accent" />
                                </motion.span>
                              )}
                            </span>
                          </motion.li>
                        )
                      })}
                    </ul>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body
          )}
      </div>
    </MotionConfig>
  )
}

export function TextArea({ className = "", rows = 3, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={rows}
      className={`${full} min-h-[4.5rem] resize-y py-2.5 leading-relaxed ${className}`}
      {...props}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

type ButtonVariant = "primary" | "ghost" | "danger"

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-background shadow-[0_0_0_1px_rgba(52,211,153,0.25),0_4px_16px_-4px_rgba(52,211,153,0.4)] " +
    "hover:bg-[#3cd9a4] hover:shadow-[0_0_0_1px_rgba(52,211,153,0.4),0_6px_20px_-4px_rgba(52,211,153,0.5)]",
  ghost:
    "border border-edge bg-surface text-zinc-300 hover:border-primary/40 hover:bg-surface-2 hover:text-foreground",
  danger:
    "border border-edge bg-surface text-red-400 hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300",
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold outline-none transition duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_rgba(56,189,248,0.25)] disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}