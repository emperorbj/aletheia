import { create } from 'zustand';

export type DownloadSheetContext = {
  identifier: string;
  title: string;
  author?: string;
  workId: string;
  coverUrl?: string | null;
};

type SheetState = {
  active: null | 'login' | 'signup' | 'download';
  downloadContext: DownloadSheetContext | null;
  openLogin: () => void;
  openSignup: () => void;
  openDownload: (ctx: DownloadSheetContext) => void;
  setAuthMode: (mode: 'login' | 'signup') => void;
  closeSheet: () => void;
};

export const useSheetStore = create<SheetState>((set) => ({
  active: null,
  downloadContext: null,

  openLogin: () => set({ active: 'login' }),
  openSignup: () => set({ active: 'signup' }),
  openDownload: (ctx) => set({ active: 'download', downloadContext: ctx }),

  setAuthMode: (mode) => set({ active: mode }),

  closeSheet: () => set({ active: null, downloadContext: null }),
}));
