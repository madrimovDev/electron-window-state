import * as path from 'path';
import type { BrowserWindow } from 'electron';
import type { WindowStateOptions, IWindowState, WindowBounds } from '../types';
import { readJSON, writeJSON, deleteFile } from '../utils/file';
import { isVisibleOnDisplays } from '../utils/display';
import { debounce } from '../utils/debounce';

const DEBOUNCE_MS = 300;

interface SavedState extends WindowBounds {
  isMaximized: boolean;
  isFullScreen: boolean;
}

function getUserDataPath(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { app } = require('electron') as typeof import('electron');
    return app.getPath('userData');
  } catch {
    return process.cwd();
  }
}

/**
 * Manages window state persistence across Electron app sessions.
 *
 * @example
 * ```typescript
 * const state = createWindowState({ defaultWidth: 1200, defaultHeight: 800 });
 *
 * const win = new BrowserWindow({
 *   x: state.x, y: state.y,
 *   width: state.width, height: state.height,
 * });
 *
 * state.manage(win);
 * ```
 */
export class WindowStateManager implements IWindowState {
  x: number;
  y: number;
  width: number;
  height: number;
  isMaximized: boolean;
  isFullScreen: boolean;

  private readonly filePath: string;
  private readonly defaultWidth: number;
  private readonly defaultHeight: number;
  private win: BrowserWindow | null = null;
  private readonly debouncedSave: () => void;

  constructor(options: WindowStateOptions = {}) {
    this.defaultWidth = options.defaultWidth ?? 800;
    this.defaultHeight = options.defaultHeight ?? 600;
    const key = options.key ?? 'main';
    const dir = options.cwd ?? getUserDataPath();
    this.filePath = path.join(dir, `window-state-${key}.json`);

    this.debouncedSave = debounce(() => this.save(), DEBOUNCE_MS);

    const loaded = this.load();
    this.x = loaded.x;
    this.y = loaded.y;
    this.width = loaded.width;
    this.height = loaded.height;
    this.isMaximized = loaded.isMaximized;
    this.isFullScreen = loaded.isFullScreen;
  }

  /**
   * Attach state tracking to a BrowserWindow.
   * Saves on move, resize, maximize/unmaximize, fullscreen toggle, and close.
   */
  manage(win: BrowserWindow): void {
    this.win = win;

    win.on('move', this.debouncedSave);
    win.on('resize', this.debouncedSave);
    win.on('maximize', () => { this.isMaximized = true; this.save(); });
    win.on('unmaximize', () => { this.isMaximized = false; this.save(); });
    win.on('enter-full-screen', () => { this.isFullScreen = true; this.save(); });
    win.on('leave-full-screen', () => { this.isFullScreen = false; this.save(); });
    win.on('close', () => { this.save(); });
  }

  /** Manually save the current window state to disk. */
  save(): void {
    if (this.win && !this.win.isDestroyed()) {
      if (!this.win.isMaximized() && !this.win.isFullScreen()) {
        const bounds = this.win.getBounds();
        this.x = bounds.x;
        this.y = bounds.y;
        this.width = bounds.width;
        this.height = bounds.height;
      }
      this.isMaximized = this.win.isMaximized();
      this.isFullScreen = this.win.isFullScreen();
    }

    const state: SavedState = {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      isMaximized: this.isMaximized,
      isFullScreen: this.isFullScreen,
    };

    writeJSON(this.filePath, state);
  }

  /** Reset to defaults and delete the saved state file. */
  reset(): void {
    this.x = 0;
    this.y = 0;
    this.width = this.defaultWidth;
    this.height = this.defaultHeight;
    this.isMaximized = false;
    this.isFullScreen = false;
    deleteFile(this.filePath);
  }

  // ─── Private helpers ────────────────────────────────────────────────────────

  private load(): SavedState {
    const saved = readJSON<SavedState>(this.filePath);

    if (!saved) return this.makeDefaults();

    const bounds: WindowBounds = {
      x: saved.x,
      y: saved.y,
      width: saved.width,
      height: saved.height,
    };

    // If saved bounds are off-screen (e.g. monitor disconnected) → use defaults
    if (!isVisibleOnDisplays(bounds)) return this.makeDefaults();

    return {
      ...bounds,
      isMaximized: saved.isMaximized ?? false,
      isFullScreen: saved.isFullScreen ?? false,
    };
  }

  private makeDefaults(): SavedState {
    return {
      x: 0,
      y: 0,
      width: this.defaultWidth,
      height: this.defaultHeight,
      isMaximized: false,
      isFullScreen: false,
    };
  }
}

/**
 * Create a new window state manager.
 *
 * @example
 * ```typescript
 * const state = createWindowState({ key: 'main', defaultWidth: 1200, defaultHeight: 800 });
 * const win = new BrowserWindow({ x: state.x, y: state.y, width: state.width, height: state.height });
 * state.manage(win);
 * ```
 */
export function createWindowState(options?: WindowStateOptions): WindowStateManager {
  return new WindowStateManager(options);
}
