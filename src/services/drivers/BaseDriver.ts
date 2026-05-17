/**
 * Abstract base class for TV drivers.
 * All brand-specific drivers (Samsung, LG, etc.) will extend this class in Layer 2.
 */
import { TVCommand } from '@types';

export abstract class BaseDriver {
  protected ip: string;
  protected port?: number;
  protected token?: string;


  constructor(ip: string, port?: number, token?: string) {
    this.ip = ip;
    this.port = port;
    this.token = token;
  }

  abstract connect(): Promise<boolean>;
  abstract disconnect(): Promise<void>;
  abstract sendKey(key: string): Promise<boolean>;
  abstract launchApp(appId: string): Promise<boolean>;
  abstract setVolume(level: number): Promise<boolean>;
  abstract isConnected(): boolean;
}
