import type { ComponentPropsWithoutRef } from 'react'

export function P({ className = '', ...props }: ComponentPropsWithoutRef<'p'>) {
  return <p {...props} className={`leading-[1.55] text-[#58586d] ${className}`} />
}
