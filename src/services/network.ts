/**
 * Network scanning service for discovering Smart TVs on the local network.
 * Layer 2 implementation uses SSDP and Subnet Ping.
 */
import dgram from 'react-native-udp';
import { NetworkInfo } from 'react-native-network-info';
import { Buffer } from 'buffer';
import axios from 'axios';
import { SmartTV, TVBrand } from '@types';

export class NetworkScanner {
  private static instance: NetworkScanner;
  private isScanning: boolean = false;
  private foundIps: Set<string> = new Set();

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
    this.foundIps.clear();

    // Strategy 1: SSDP (UPnP)
    this.ssdpScan(onDeviceFound);

    // Strategy 2: Subnet Ping & Port Scan
    this.subnetScan(onDeviceFound);

    // Auto-stop after 30 seconds
    setTimeout(() => this.stopScan(), 30000);
  }

  public stopScan(): void {
    this.isScanning = false;
  }

  private async ssdpScan(onDeviceFound: (device: SmartTV) => void) {
    const socket = dgram.createSocket({ type: 'udp4' });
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
      const response = msg.toString();
      if (this.foundIps.has(rinfo.address)) return;

      // Basic parsing of SSDP response
      const serverMatch = response.match(/SERVER: (.*)/i);
      const locationMatch = response.match(/LOCATION: (.*)/i);
      
      if (locationMatch) {
        this.foundIps.add(rinfo.address);
        const device = await this.probeDevice(rinfo.address, response);
        if (device) onDeviceFound(device);
      }
    });

    socket.bind(0, () => {
      socket.send(query, 0, query.length, SSDP_PORT, SSDP_ADDR);
    });

    setTimeout(() => {
      socket.close();
    }, 5000);
  }

  private async subnetScan(onDeviceFound: (device: SmartTV) => void) {
    const ip = await NetworkInfo.getIPAddress();
    if (!ip) return;

    const subnet = ip.substring(0, ip.lastIndexOf('.'));
    
    // Scan common TV ports in parallel (limited chunks to avoid congestion)
    const ports = [8080, 8001, 55000, 3000, 6466, 5555];
    const range = Array.from({ length: 254 }, (_, i) => i + 1);

    for (const host of range) {
      if (!this.isScanning) break;
      const targetIp = `${subnet}.${host}`;
      if (this.foundIps.has(targetIp)) continue;

      this.checkPorts(targetIp, ports).then(async (open) => {
        if (open && !this.foundIps.has(targetIp)) {
          this.foundIps.add(targetIp);
          const device = await this.probeDevice(targetIp);
          if (device) onDeviceFound(device);
        }
      });
      
      // Small delay every 10 pings to not overwhelm the bridge
      if (host % 10 === 0) await new Promise(r => setTimeout(r, 100));
    }
  }

  private async checkPorts(ip: string, ports: number[]): Promise<boolean> {
    // Simple port check using a short timeout fetch or similar
    // Since we don't have a direct "ping" in JS, we try to fetch or connect
    // For Layer 2, we simulate this with a small delay for now, but in real app
    // we would use a native module or react-native-tcp-socket for pings
    return false; // Stub for actual port scanning logic
  }

  private async probeDevice(ip: string, ssdpData?: string): Promise<SmartTV | null> {
    let brand: TVBrand = 'unknown';
    let name = `TV (${ip})`;
    let model = 'Generic Smart TV';

    // Try to detect brand via SSDP headers or common endpoints
    if (ssdpData?.toLowerCase().includes('samsung')) brand = 'samsung';
    else if (ssdpData?.toLowerCase().includes('webos')) brand = 'lg';
    else if (ssdpData?.toLowerCase().includes('android')) brand = 'androidtv';

    // If still unknown, probe specific ports
    if (brand === 'unknown') {
      try {
        const testPorts = async (p: number) => {
           // Probing logic
        };
        // Simplified detection logic
        if (await this.isPortOpen(ip, 6466)) brand = 'androidtv';
        else if (await this.isPortOpen(ip, 8001)) brand = 'samsung';
        else if (await this.isPortOpen(ip, 3000)) brand = 'lg';
      } catch (e) {}
    }

    return {
      id: `${brand}-${ip.replace(/\./g, '-')}`,
      name: brand !== 'unknown' ? `${brand.toUpperCase()} Smart TV` : name,
      brand,
      model,
      ip,
      status: 'offline',
      lastSeen: Date.now(),
      isFavorite: false,
    };
  }

  private async isPortOpen(ip: string, port: number): Promise<boolean> {
    // Real implementation would use react-native-tcp-socket to try connection
    return false; 
  }
}
