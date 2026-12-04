import { IconCheck } from '@tabler/icons-react'

export function AnswerCard() {
  return (
    <aside
      aria-hidden="true"
      className="relative isolate grid place-items-center overflow-hidden bg-brand bg-[radial-gradient(#ffffff38_1px,transparent_1.3px)] bg-size-[19px_19px] max-[651px]:h-[145px]"
    >
      <div className="absolute aspect-square w-[130%] rounded-full border border-white/28 [transform:scaleY(.55)_rotate(-34deg)]" />
      <div className="w-[52%] max-w-52 -rotate-10 rounded-2xl border-2 border-ink bg-[#f5f4ff] p-5 text-brand shadow-[7px_8px_0_var(--rtqs-ink)] max-[651px]:w-31 max-[651px]:translate-y-2 max-[651px]:p-2.5">
        <div className="flex items-center justify-between">
          <i className="h-1.25 w-1/4 rounded-full bg-[#b8b2ee]" />
          <i className="size-2 rounded-full bg-brand" />
        </div>
        <strong className="block text-center text-[75px] leading-[1.35] font-black max-[651px]:text-[38px]">
          ?
        </strong>
        <div className="grid grid-cols-2 gap-1.5 text-center font-bold *:rounded-[7px] *:p-2.25 max-[651px]:*:p-0.5">
          {['A', 'B', 'C'].map((answer) => (
            <span key={answer} className="border border-[#bdb6f4] bg-[#e7e4ff]">
              {answer}
            </span>
          ))}
          <span className="translate-x-[7px] translate-y-1 rotate-[8deg] border-2 border-ink bg-highlight text-ink">
            <IconCheck size={16} stroke={3} className="inline-block" aria-hidden="true" />
          </span>
        </div>
      </div>
    </aside>
  )
}
