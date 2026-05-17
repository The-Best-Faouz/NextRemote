/**
 * Mock driver for simulation mode.
 * Simulates TV responses without network communication.
 */
import { BaseDriver } from './BaseDriver';

export class SimulationDriver extends BaseDriver {
  private isConnectedFlag: boolean = false;

  async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isConnectedFlag = true;
        resolve(true);
      }, 500);
    });
  }

  async disconnect(): Promise<void> {
    this.isConnectedFlag = false;
  }

  async sendKey(key: string): Promise<boolean> {
    console.log(`[SIMULATION] Sending key: ${key}`);
    return true;
  }

  async launchApp(appId: string): Promise<boolean> {
    console.log(`[SIMULATION] Launching app: ${appId}`);
    return true;
  }

  async setVolume(level: number): Promise<boolean> {
    console.log(`[SIMULATION] Setting volume to: ${level}`);
    return true;
  }

  isConnected(): boolean {
    return this.isConnectedFlag;
  }
}
