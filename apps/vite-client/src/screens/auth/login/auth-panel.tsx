import type { ReactNode } from 'react'
import { AnswerCard } from './answer-card'

export function AuthPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-svh place-items-center p-[clamp(16px,4vw,64px)]">
      <section
        className="grid w-full max-w-[440px] overflow-hidden rounded-3xl border border-[#dfdfeb] bg-white shadow-[0_20px_70px_-35px_#27244846] min-[651px]:min-h-[510px] min-[651px]:max-w-[940px] min-[651px]:grid-cols-[.88fr_1.12fr]"
        aria-labelledby="login-title"
      >
        <AnswerCard />
        <div className="flex flex-col p-[clamp(28px,4.5vw,64px)]">
          <div className="flex items-center gap-2.25 text-[26px] font-black tracking-[-.08em]">
            <img src={`${import.meta.env.BASE_URL}rtqs-logo.svg`} width="38" height="38" alt="" />
            RTQS
          </div>
          <div className="my-auto pt-6.5 pb-1.5 min-[651px]:py-8" aria-live="polite">
            <h1
              id="login-title"
              className="text-[clamp(32px,3.1vw,44px)] leading-[1.1] font-bold tracking-[-.055em]"
            >
              {title}
            </h1>
            {children}
          </div>
        </div>
      </section>
    </main>
  )
}
