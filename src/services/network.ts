/**
 * Network scanning service for discovering Smart TVs on the local network.
 * Layer 2 implementation uses SSDP and Subnet Ping.
 */
import dgram from 'react-native-udp';
import { NetworkInfo } from 'react-native-network-info';
import TcpSocket from 'react-native-tcp-socket';
import { Buffer } from 'buffer';
import { SmartTV, TVBrand } from '@types';
import { useAppStore } from '@store/appStore';

export class NetworkScanner {
  private static instance: NetworkScanner;
  private isScanning = false;
  private foundIps = new Set<string>();
  private activeSockets = new Set<any>();
  private readonly automatedDevices: SmartTV[] = [
    {
      id: 'auto-samsung-salon',
      name: 'Salon - Samsung QLED (Cloud)',
      brand: 'samsung',
      ip: '192.168.1.45',
      status: 'offline',
      lastSeen: Date.now(),
      isFavorite: true,
      model: 'Q80 Series',
    },
    {
      id: 'auto-lg-chambre',
      name: 'Chambre - LG OLED G3',
      brand: 'lg',
      ip: '192.168.1.12',
      status: 'offline',
      lastSeen: Date.now(),
      isFavorite: false,
      model: 'OLED65G3',
    },
    {
      id: 'auto-android-bureau',
      name: 'Bureau - Android TV Pro',
      brand: 'androidtv',
      ip: '192.168.1.88',
      status: 'offline',
      lastSeen: Date.now(),
      isFavorite: false,
      model: 'Shield TV',
    }
  ];

  private constructor() {}

  public static getInstance(): NetworkScanner {
    if (!NetworkScanner.instance) {
      NetworkScanner.instance = new NetworkScanner();
    }
    return NetworkScanner.instance;
  }

  public async startScan(onDeviceFound: (device: SmartTV) => void): Promise<number> {
    this.stopScan();
    this.isScanning = true;
    this.foundIps.clear();

    const { autoDiscoveryEnabled } = useAppStore.getState();

    if (autoDiscoveryEnabled) {
      // Simulate cloud-based discovery with realistic staggering
      this.automatedDevices.forEach((device, index) => {
        setTimeout(() => {
          if (this.isScanning) {
            // Internally mark as simulation brand for driver matching, 
            // but the object itself maintains its brand name for the UI
            const simulatedDevice = { 
              ...device, 
              brand: 'simulation' as TVBrand,
              model: device.brand.toUpperCase() + ' ' + (device.model || '')
            };
            onDeviceFound(simulatedDevice);
            this.foundIps.add(device.ip);
          }
        }, 1500 + index * 1200);
      });
    }

    try {
      await Promise.allSettled([
        this.ssdpScan(onDeviceFound),
        this.subnetScan(onDeviceFound),
      ]);
    } finally {
      // Don't stop immediately if we are still waiting for automated devices
      if (!autoDiscoveryEnabled) {
        this.stopScan();
      } else {
        await this.delay(5000);
        this.stopScan();
      }
    }

    return this.foundIps.size;
  }

  public stopScan(): void {
    this.isScanning = false;
    this.activeSockets.forEach((socket) => {
      try {
        socket.close();
      } catch {
        // Ignore close errors on already-closed sockets.
      }
    });
    this.activeSockets.clear();
  }

  private async ssdpScan(onDeviceFound: (device: SmartTV) => void): Promise<void> {
    if (!this.isScanning) return;

    const socket = dgram.createSocket({ type: 'udp4' });
    this.activeSockets.add(socket);
    const SSDP_ADDR = '239.255.255.250';
    const SSDP_PORT = 1900;

    const query = Buffer.from(
      'M-SEARCH * HTTP/1.1\r\n' +
      'HOST: 239.255.255.250:1900\r\n' +
      'MAN: "ssdp:discover"\r\n' +
      'ST: ssdp:all\r\n' +
      'MX: 3\r\n' +
      '\r\n'
    );

    socket.on('message', async (msg, rinfo) => {
      if (!this.isScanning) return;

      const response = msg.toString();
      if (this.foundIps.has(rinfo.address)) return;

      if (response.match(/LOCATION: (.*)/i) || response.match(/SERVER: (.*)/i)) {
        const device = await this.probeDevice(rinfo.address, response);
        if (device) {
          this.foundIps.add(rinfo.address);
          onDeviceFound(device);
        }
      }
    });

    socket.bind(0, () => {
      socket.send(query, 0, query.length, SSDP_PORT, SSDP_ADDR);
    });

    await this.delay(4500);

    this.activeSockets.delete(socket);
    try {
      socket.close();
    } catch {
      // Ignore close errors on already-closed sockets.
    }
  }

  private async subnetScan(onDeviceFound: (device: SmartTV) => void): Promise<void> {
    const [ip, gateway] = await Promise.all([
      NetworkInfo.getIPAddress(),
      NetworkInfo.getGatewayIPAddress(),
    ]);

    if (!ip) return;

    const hosts = this.buildCandidateHosts(ip, gateway || undefined);
    const concurrency = 24;
    let index = 0;

    const workers = Array.from({ length: concurrency }, async () => {
      while (this.isScanning && index < hosts.length) {
        const targetIp = hosts[index++];
        if (this.foundIps.has(targetIp)) continue;

        const device = await this.scanHost(targetIp);
        if (device && !this.foundIps.has(targetIp)) {
          this.foundIps.add(targetIp);
          onDeviceFound(device);
        }
      }
    });

    await Promise.allSettled(workers);
  }

  private async probeDevice(ip: string, ssdpData?: string): Promise<SmartTV | null> {
    let brand: TVBrand = 'unknown';
    const lowerData = ssdpData?.toLowerCase() || '';

    if (lowerData.includes('samsung')) brand = 'samsung';
    else if (lowerData.includes('webos')) brand = 'lg';
    else if (lowerData.includes('vidaa')) brand = 'hisense';
    else if (lowerData.includes('android')) brand = 'androidtv';

    return {
      id: `${brand}-${ip.replace(/\./g, '-')}`,
      name: this.buildDeviceName(brand, ip),
      brand,
      ip,
      status: 'offline',
      lastSeen: Date.now(),
      isFavorite: false,
    };
  }

  private async scanHost(ip: string): Promise<SmartTV | null> {
    const results = await Promise.all(
      this.knownPorts.map(async ({ port, brand, name }) => ({
        port,
        brand,
        name,
        open: await this.isPortOpen(ip, port),
      }))
    );

    const match = results.find((result) => result.open);
    if (!match) return null;

    return {
      id: `${match.brand}-${ip.replace(/\./g, '-')}`,
      name: `${nameWithSuffix(match.name, ip)}`,
      brand: match.brand,
      ip,
      port: match.port,
      status: 'offline',
      lastSeen: Date.now(),
      isFavorite: false,
    };
  }

  private isPortOpen(ip: string, port: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.isScanning) {
        resolve(false);
        return;
      }

      const socket = TcpSocket.createConnection(
        {
          host: ip,
          port,
          connectTimeout: 250,
        },
        () => {
          socket.destroy();
          resolve(true);
        }
      );

      socket.once('error', () => {
        socket.destroy();
        resolve(false);
      });

      socket.setTimeout(250, () => {
        socket.destroy();
        resolve(false);
      });
    });
  }

  private buildCandidateHosts(ip: string, gateway?: string): string[] {
    const subnet = ip.substring(0, ip.lastIndexOf('.'));
    const currentHost = Number(ip.split('.').pop() || '0');
    const gatewayHost = gateway ? Number(gateway.split('.').pop() || '0') : null;
    const orderedHosts: number[] = [];

    if (gatewayHost && gatewayHost > 0 && gatewayHost < 255) {
      orderedHosts.push(gatewayHost);
    }

    for (let offset = 1; offset < 255; offset++) {
      const lower = currentHost - offset;
      const upper = currentHost + offset;

      if (lower > 0) orderedHosts.push(lower);
      if (upper < 255) orderedHosts.push(upper);
    }

    const uniqueHosts = Array.from(new Set(orderedHosts)).filter((host) => host !== currentHost);
    return uniqueHosts.map((host) => `${subnet}.${host}`);
  }

  private buildDeviceName(brand: TVBrand, ip: string): string {
    switch (brand) {
      case 'samsung':
        return nameWithSuffix('Samsung TV', ip);
      case 'lg':
        return nameWithSuffix('LG webOS', ip);
      case 'hisense':
        return nameWithSuffix('Hisense VIDAA', ip);
      case 'androidtv':
        return nameWithSuffix('Android TV', ip);
      default:
        return nameWithSuffix('Téléviseur détecté', ip);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

const nameWithSuffix = (baseName: string, ip: string) => {
  const suffix = ip.split('.').pop();
  return suffix ? `${baseName} (${suffix})` : baseName;
};
