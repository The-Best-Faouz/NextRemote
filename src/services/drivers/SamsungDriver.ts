/**
 * Driver for Samsung Smart TVs (Tizen OS).
 * Uses WebSockets on port 8001/8002 and REST API for apps.
 */
import { BaseDriver } from './BaseDriver';
import { StorageService } from '@services/storage';

export class SamsungDriver extends BaseDriver {
  private ws: WebSocket | null = null;
  protected isConnectedFlag: boolean = false;

  constructor(ip: string, port: number = 8001, token?: string) {
    super(ip, port, token);
    this.token = token || (StorageService.getString(`samsung_token_${ip}`) || undefined);
  }

  async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      const url = `ws://${this.ip}:${this.port}/api/v2/channels/samsung.remote.control?name=${encodeURIComponent('NextRemote')}${this.token ? `&token=${this.token}` : ''}`;
      
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('Samsung WebSocket opened');
      };

      this.ws.onmessage = (e) => {
        const response = JSON.parse(e.data);
        if (response.event === 'ms.channel.connect') {
          if (response.data.token) {
            this.token = response.data.token;
            StorageService.set(`samsung_token_${this.ip}`, this.token!);
          }
          this.isConnectedFlag = true;
          resolve(true);
        } else if (response.event === 'ms.channel.unauthorized') {
          console.log('Samsung TV needs authorization');
          // In real app, trigger UI notification
          resolve(false);
        }
      };

      this.ws.onerror = (e) => {
        console.error('Samsung WS Error:', e);
        this.isConnectedFlag = false;
        resolve(false);
      };

      this.ws.onclose = () => {
        this.isConnectedFlag = false;
      };

      // Timeout connection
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

    const samsungKeys: Record<string, string> = {
      'POWER': 'KEY_POWER',
      'HOME': 'KEY_HOME',
      'BACK': 'KEY_RETURN',
      'MENU': 'KEY_MENU',
      'DPAD_UP': 'KEY_UP',
      'DPAD_DOWN': 'KEY_DOWN',
      'DPAD_LEFT': 'KEY_LEFT',
      'DPAD_RIGHT': 'KEY_RIGHT',
      'DPAD_CENTER': 'KEY_ENTER',
      'VOLUME_UP': 'KEY_VOLUP',
      'VOLUME_DOWN': 'KEY_VOLDOWN',
      'VOLUME_MUTE': 'KEY_MUTE',
      'CH_UP': 'KEY_CH_UP',
      'CH_DOWN': 'KEY_CH_DOWN',
    };

    const cmd = {
      method: 'ms.remote.control',
      params: {
        Cmd: 'Click',
        DataOfCmd: samsungKeys[key] || key,
        Option: false,
        TypeOfRemote: 'SendRemoteKey',
      },
    };

    this.ws.send(JSON.stringify(cmd));
    return true;
  }

  async launchApp(appId: string): Promise<boolean> {
    try {
      // appId example: "11101200001" for Netflix
      const res = await fetch(`http://${this.ip}:8001/api/v2/applications/${appId}`, {
        method: 'POST'
      });
      return res.ok;
    } catch (e) {
      console.error('Samsung App Launch Error:', e);
      return false;
    }
  }

  async setVolume(level: number): Promise<boolean> {
    // Samsung doesn't support direct volume set via WS easily on all models
    // Usually handled by sending multiple VOLUP/VOLDOWN
    return false;
  }

  isConnected(): boolean {
    return this.isConnectedFlag;
  }
}
