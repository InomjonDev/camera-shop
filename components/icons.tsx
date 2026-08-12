import type { SVGProps } from "react"

type IconProps = SVGProps<SVGSVGElement>

function base(props: IconProps) {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true,
    ...props,
  }
}

export function CameraLogo(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M3.5 6h10v12h-10zM13.5 10h7v8h-7z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="12" r="2.6" stroke="#34d399" strokeWidth="1.6" />
      <circle cx="17" cy="14" r="1.3" fill="#38bdf8" />
      <path d="M6 3.5v2.5M10 3.5v2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function MenuIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function CloseIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function CheckIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 12.5 10 18l9.5-12" />
    </svg>
  )
}

export function PencilIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="1.8">
      <path d="M4 20h4L20 8l-4-4L4 16v4z" strokeLinejoin="round" />
      <path d="M14 6l4 4" />
    </svg>
  )
}

export function EyeIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="1.8">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  )
}

export function EyeOffIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="1.8">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
      <path d="M5 5l14 14M9.5 10.5a2.5 2.5 0 003 3M4.5 8.8A10.5 10.5 0 002 12s3.5 6 10 6c1.8 0 3.4-.4 4.8-1M19.5 8.8A10.6 10.6 0 0122 12s-3.5 6-10 6" strokeLinecap="round" />
    </svg>
  )
}

export function TrashIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PlusIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function XIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...base({ className })} {...rest} stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function GoogleIcon({ className, ...rest }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden {...rest}>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52Z" />
    </svg>
  )
}