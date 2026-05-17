/**
 * Driver for LG Smart TVs (webOS).
 * Uses WebSockets on port 3000 (LG Connect Apps Protocol).
 */
import { BaseDriver } from './BaseDriver';
import { StorageService } from '@services/storage';

export class LGDriver extends BaseDriver {
  private ws: WebSocket | null = null;
  private clientKey: string | null = null;
  private isConnectedFlag: boolean = false;
  private requestId: number = 0;

  constructor(ip: string, port: number = 3000, token?: string) {
    super(ip, port, token);
    this.clientKey = token || (StorageService.getString(`lg_key_${ip}`) || null);
  }

  async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      this.ws = new WebSocket(`ws://${this.ip}:${this.port}`);

      this.ws.onopen = () => {
        const handshake = {
          type: 'register',
          payload: {
            'client-key': this.clientKey,
            manifest: {
              permissions: [
                'LAUNCH', 'CONTROL_AUDIO', 'CONTROL_INPUT_TEXT', 'CONTROL_INPUT_MOUSE', 'READ_INSTALLED_APPS'
              ]
            }
          }
        };
        this.ws?.send(JSON.stringify(handshake));
      };

      this.ws.onmessage = (e) => {
        const response = JSON.parse(e.data);
        if (response.type === 'registered') {
          this.clientKey = response.payload['client-key'];
          StorageService.set(`lg_key_${this.ip}`, this.clientKey!);
          this.isConnectedFlag = true;
          resolve(true);
        }
      };

      this.ws.onerror = (e) => {
        console.error('LG WS Error:', e);
        this.isConnectedFlag = false;
        resolve(false);
      };

      this.ws.onclose = () => {
        this.isConnectedFlag = false;
      };

      setTimeout(() => {
        if (!this.isConnectedFlag) resolve(false);
      }, 10000); // LG might take time for physical approval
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

    const lgUris: Record<string, string> = {
      'DPAD_UP': 'ssap://com.webos.service.ime/sendKeyUp',
      'DPAD_DOWN': 'ssap://com.webos.service.ime/sendKeyDown',
      'DPAD_LEFT': 'ssap://com.webos.service.ime/sendLeftKey',
      'DPAD_RIGHT': 'ssap://com.webos.service.ime/sendRightKey',
      'DPAD_CENTER': 'ssap://com.webos.service.ime/sendEnterKey',
      'VOLUME_UP': 'ssap://audio/volumeUp',
      'VOLUME_DOWN': 'ssap://audio/volumeDown',
      'VOLUME_MUTE': 'ssap://audio/setMute',
      'POWER': 'ssap://system/turnOff',
      'HOME': 'ssap://system.launcher/launch', // Special case: needs payload
      'BACK': 'ssap://com.webos.service.ime/sendBackKey',
    };

    const uri = lgUris[key];
    if (!uri) return false;

    const request = {
      id: ++this.requestId,
      type: 'request',
      uri: uri,
      payload: key === 'HOME' ? { id: 'com.webos.app.home' } : {}
    };

    this.ws.send(JSON.stringify(request));
    return true;
  }

  async launchApp(appId: string): Promise<boolean> {
    if (!this.isConnectedFlag || !this.ws) return false;

    const request = {
      id: ++this.requestId,
      type: 'request',
      uri: 'ssap://system.launcher/launch',
      payload: { id: appId }
    };

    this.ws.send(JSON.stringify(request));
    return true;
  }

  async setVolume(level: number): Promise<boolean> {
    if (!this.isConnectedFlag || !this.ws) return false;

    const request = {
      id: ++this.requestId,
      type: 'request',
      uri: 'ssap://audio/setVolume',
      payload: { volume: level }
    };

    this.ws.send(JSON.stringify(request));
    return true;
  }

  isConnected(): boolean {
    return this.isConnectedFlag;
  }
}
