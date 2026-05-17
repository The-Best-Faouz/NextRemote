/**
 * Core type definitions for the NextRemote application.
 * Defines the domain models and navigation structures.
 */

export type TVBrand = 'samsung' | 'lg' | 'androidtv' | 'roku' | 'hisense' | 'simulation' | 'unknown';

export type TVStatus = 'connected' | 'connecting' | 'offline' | 'pairing' | 'error';

export interface SmartTV {
  id: string;
  name: string;
  brand: TVBrand;
  model?: string;
  ip: string;
  mac?: string;
  port?: number;
  status: TVStatus;
  token?: string;
  lastSeen: number;
  isFavorite: boolean;
}

export type CommandCategory = 'navigation' | 'volume' | 'media' | 'system' | 'number';

export interface TVCommand {
  key: string;
  label: string;
  icon: string;
  category: CommandCategory;
}

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Permissions: undefined;
  Home: undefined;
  Discovery: undefined;
  Pairing: { tvId: string };
  Remote: { tvId: string };
  Trackpad: { tvId: string };
  Keyboard: { tvId: string };
  Apps: { tvId: string };
  Macros: { tvId: string };
  Settings: undefined;
};
