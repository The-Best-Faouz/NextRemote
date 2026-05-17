/**
 * Connection Manager service.
 * Manages active TV drivers and provides a centralized interface for components.
 */
import { SmartTV } from '@types';
import { BaseDriver } from './drivers/BaseDriver';
import { AndroidTVDriver } from './drivers/AndroidTVDriver';

class ConnectionManager {
  private static instance: ConnectionManager;
  private activeDriver: BaseDriver | null = null;
  private activeTvId: string | null = null;
  private listeners: Set<(status: boolean) => void> = new Set();

  private constructor() {}

  public static getInstance(): ConnectionManager {
    if (!ConnectionManager.instance) {
      ConnectionManager.instance = new ConnectionManager();
    }
    return ConnectionManager.instance;
  }

  public async connect(tv: SmartTV): Promise<boolean> {
    // If same TV already connected, return
    if (this.activeTvId === tv.id && this.activeDriver?.isConnected()) {
      return true;
    }

    // Disconnect previous driver
    await this.disconnect();

    // Instantiate correct driver based on brand
    switch (tv.brand) {
      case 'androidtv':
        this.activeDriver = new AndroidTVDriver(tv.ip, tv.port, tv.token);
        break;
      case 'samsung':
      case 'lg':
      case 'roku':
        // Not supported yet in Layer 2
        console.error(`${tv.brand} is not supported yet`);
        return false;
      default:
        console.error(`Unknown TV brand: ${tv.brand}`);
        return false;
    }

    const success = await this.activeDriver.connect();
    if (success) {
      this.activeTvId = tv.id;
      this.notifyListeners(true);
    }
    return success;
  }

  public async disconnect(): Promise<void> {
    if (this.activeDriver) {
      await this.activeDriver.disconnect();
      this.activeDriver = null;
      this.activeTvId = null;
      this.notifyListeners(false);
    }
  }

  public getDriver(): BaseDriver | null {
    return this.activeDriver;
  }

  public isConnected(): boolean {
    return this.activeDriver?.isConnected() || false;
  }

  public addListener(callback: (status: boolean) => void) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(status: boolean) {
    this.listeners.forEach(listener => listener(status));
  }
}

export default ConnectionManager.getInstance();
