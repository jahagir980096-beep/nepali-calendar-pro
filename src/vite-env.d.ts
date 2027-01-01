/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface NcpUpdateProgress {
  status: 'idle' | 'downloading' | 'ready' | 'installing' | 'error';
  percent: number;
  downloadedBytes?: number;
  totalBytes?: number;
  error?: string;
}

interface NcpUpdaterBridge {
  startDownload: (url: string) => Promise<{ ok: boolean; cancelled?: boolean; error?: string }>;
  cancelDownload: () => void;
  installAndRestart: () => Promise<{ ok: boolean; error?: string }>;
  onProgress: (callback: (payload: NcpUpdateProgress) => void) => () => void;
}

interface NcpAndroidUpdaterBridge {
  startDownload: (url: string) => void;
  cancelDownload: () => void;
  installPending: () => void;
}

interface Window {
  ncpUpdater?: NcpUpdaterBridge;
  ncpAndroidUpdater?: NcpAndroidUpdaterBridge;
  __ncpAndroidUpdateProgress?: (payload: NcpUpdateProgress) => void;
}
