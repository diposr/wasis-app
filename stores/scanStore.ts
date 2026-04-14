import { create } from 'zustand';

interface ScanState {
  imageUri: string | null;
  imageBase64: string | null;
  setImage: (uri: string, base64: string) => void;
  clearImage: () => void;
}

export const useScanStore = create<ScanState>((set) => ({
  imageUri: null,
  imageBase64: null,
  setImage: (uri, base64) => {
    console.log('[ScanStore] Setting image:', { uri: uri ? 'present' : 'null', base64: base64 ? `${base64.length} chars` : 'null' });
    set({ imageUri: uri, imageBase64: base64 });
  },
  clearImage: () => {
    console.log('[ScanStore] Clearing image');
    set({ imageUri: null, imageBase64: null });
  },
}));
