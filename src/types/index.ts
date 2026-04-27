import type { BrowserWindow } from 'electron';

/**
 * Window bounds — position and size
 */
export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Options for createWindowState
 */
export interface WindowStateOptions {
  /** Unique key for this window (allows multiple windows). Default: 'main' */
  key?: string;
  /** Default window width if no saved state exists. Default: 800 */
  defaultWidth?: number;
  /** Default window height if no saved state exists. Default: 600 */
  defaultHeight?: number;
  /** Directory to store the JSON file. Default: app.getPath('userData') */
  cwd?: string;
}

/**
 * Managed window state — use to initialize BrowserWindow and track changes
 */
export interface IWindowState extends WindowBounds {
  /** Whether the window was maximized when last closed */
  isMaximized: boolean;
  /** Whether the window was in fullscreen when last closed */
  isFullScreen: boolean;
  /**
   * Attach state tracking to a BrowserWindow.
   * Automatically saves on move, resize, maximize, and close.
   */
  manage(win: BrowserWindow): void;
  /** Manually save the current state */
  save(): void;
  /** Reset state to defaults and delete the saved file */
  reset(): void;
}
