/**
 * Driver for Hisense Smart TVs (VIDAA OS).
 * Uses WebSockets on port 36669.
 */
import { BaseDriver } from './BaseDriver';

export class HisenseDriver extends BaseDriver {
  private ws: WebSocket | null = null;
  private isConnectedFlag: boolean = false;

  async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      // Trying port 36669 (standard VIDAA)
      this.ws = new WebSocket(`ws://${this.ip}:36669`);

      this.ws.onopen = () => {
        this.isConnectedFlag = true;
        resolve(true);
      };

      this.ws.onerror = () => {
        this.isConnectedFlag = false;
        resolve(false);
      };

      this.ws.onclose = () => {
        this.isConnectedFlag = false;
      };

      setTimeout(() => {
        if (!this.isConnectedFlag) resolve(false);
      }, 5000);
    });
  }

  async disconnect(): Promise<void> {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnectedFlag = false;
  }

  async sendKey(key: string): Promise<boolean> {
    if (!this.isConnectedFlag || !this.ws) return false;

    const hisenseKeys: Record<string, number> = {
      'VOLUME_UP': 24,
      'VOLUME_DOWN': 25,
      'VOLUME_MUTE': 164,
      'DPAD_UP': 19,
      'DPAD_DOWN': 20,
      'DPAD_LEFT': 21,
      'DPAD_RIGHT': 22,
      'DPAD_CENTER': 23,
      'BACK': 4,
      'HOME': 3,
      'POWER': 26,
    };

    const code = hisenseKeys[key];
    if (!code) return false;

    const cmd = {
      type: 'key',
      key_code: code
    };

    this.ws.send(JSON.stringify(cmd));
    return true;
  }

  async launchApp(appId: string): Promise<boolean> {
    // VIDAA app launch logic (varies by model)
    return true;
  }

  async setVolume(level: number): Promise<boolean> {
    return true;
  }

  isConnected(): boolean {
    return this.isConnectedFlag;
  }
}
