import { create } from 'zustand'

type PageState = {
  title: string
  setTitle: (title: string) => void
}

export const usePageStore = create<PageState>((set) => ({
  title: 'RTQS',
  setTitle: (title) => set({ title }),
}))
