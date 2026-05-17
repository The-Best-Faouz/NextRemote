/**
 * Network scanning service for discovering Smart TVs on the local network.
 * Layer 1 implementation uses mock data.
 */
import { SmartTV } from '@types';

export class NetworkScanner {
  private static instance: NetworkScanner;
  private isScanning: boolean = false;

  private constructor() {}

  public static getInstance(): NetworkScanner {
    if (!NetworkScanner.instance) {
      NetworkScanner.instance = new NetworkScanner();
    }
    return NetworkScanner.instance;
  }

  public async startScan(onDeviceFound: (device: SmartTV) => void): Promise<void> {
    if (this.isScanning) return;
    this.isScanning = true;

    // Simulating network discovery delay
    setTimeout(() => {
      const mockDevices: SmartTV[] = [
        {
          id: 'samsung-1',
          name: 'Living Room TV',
          brand: 'samsung',
          ip: '192.168.1.10',
          status: 'offline',
          lastSeen: Date.now(),
          isFavorite: false,
        },
        {
          id: 'lg-1',
          name: 'Bedroom LG',
          brand: 'lg',
          ip: '192.168.1.14',
          status: 'offline',
          lastSeen: Date.now(),
          isFavorite: false,
        },
        {
          id: 'android-1',
          name: 'Kitchen TV',
          brand: 'androidtv',
          ip: '192.168.1.20',
          status: 'offline',
          lastSeen: Date.now(),
          isFavorite: false,
        },
      ];

      mockDevices.forEach(device => onDeviceFound(device));
      this.isScanning = false;
    }, 2000);
  }

  public stopScan(): void {
    this.isScanning = false;
  }

  /**
   * Stubs for Layer 2 implementation:
   * 
   * private async ssdpScan() {}
   * private async mdnsScan() {}
   * private async pingSubnet() {}
   * private detectBrand(discoveryData: any): TVBrand {}
   */
}
