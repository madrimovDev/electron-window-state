/**
 * @madrimov/electron-window-state
 * Save and restore Electron window position, size, and state across sessions.
 */

// Types
export type { WindowBounds, WindowStateOptions, IWindowState } from './types';

// Core
export { WindowStateManager, createWindowState } from './core/window-state';
