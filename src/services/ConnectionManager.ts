/**
 * Connection Manager service.
 * Manages active TV drivers and provides a centralized interface for components.
 */
import { SmartTV } from '@types';
import { BaseDriver } from './drivers/BaseDriver';
import { AndroidTVDriver } from './drivers/AndroidTVDriver';
import { SamsungDriver } from './drivers/SamsungDriver';
import { LGDriver } from './drivers/LGDriver';
import { HisenseDriver } from './drivers/HisenseDriver';
import { SimulationDriver } from './drivers/SimulationDriver';

class ConnectionManager {
  private static instance: ConnectionManager;
  private activeDriver: BaseDriver | null = null;
  private activeTvId: string | null = null;
  private activeTvName: string | null = null;
  private listeners: Set<(status: boolean) => void> = new Set();

  private constructor() {}

  public static getInstance(): ConnectionManager {
    if (!ConnectionManager.instance) {
      ConnectionManager.instance = new ConnectionManager();
    }
    return ConnectionManager.instance;
  }

  public async connect(tv: SmartTV): Promise<boolean> {
    if (this.activeTvId === tv.id && this.activeDriver?.isConnected()) {
      return true;
    }

    await this.disconnect();

    let driver: BaseDriver | null = null;

    switch (tv.brand) {
      case 'simulation':
        driver = new SimulationDriver(tv.ip, tv.port, tv.token);
        break;
      case 'androidtv':
        driver = new AndroidTVDriver(tv.ip, tv.port, tv.token);
        break;
      case 'samsung':
        driver = new SamsungDriver(tv.ip, tv.port || 8001, tv.token);
        break;
      case 'lg':
        driver = new LGDriver(tv.ip, tv.port || 3000, tv.token);
        break;
      case 'hisense':
        driver = new HisenseDriver(tv.ip, tv.port || 36669, tv.token);
        break;
      case 'unknown':
        // Probe logic: try Android TV then Samsung then LG
        const android = new AndroidTVDriver(tv.ip);
        if (await android.connect()) {
           driver = android;
           break;
        }
        
        const samsung = new SamsungDriver(tv.ip);
        if (await samsung.connect()) {
           driver = samsung;
           break;
        }

        const lg = new LGDriver(tv.ip);
        if (await lg.connect()) {
           driver = lg;
           break;
        }

        return false;
      default:
        return false;
    }

    if (driver) {
      this.activeDriver = driver;
      const success = await this.activeDriver.connect();
      if (success) {
        this.activeTvId = tv.id;
        this.activeTvName = tv.name;
        this.notifyListeners(true);
      }
      return success;
    }
    
    return false;
  }

  public async disconnect(): Promise<void> {
    if (this.activeDriver) {
      await this.activeDriver.disconnect();
      this.activeDriver = null;
      this.activeTvId = null;
      this.activeTvName = null;
      this.notifyListeners(false);
    }
  }

  public getDriver(): BaseDriver | null {
    return this.activeDriver;
  }

  public getActiveTvId(): string | null {
    return this.activeTvId;
  }

  public getActiveTvName(): string | null {
    return this.activeTvName;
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
