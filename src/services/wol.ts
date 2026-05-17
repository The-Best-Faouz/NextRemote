/**
 * Centralized service for Wake-on-LAN (WOL).
 * Sends a Magic Packet via UDP to wake up compatible TVs.
 */
import dgram from 'react-native-udp';
import { Buffer } from 'buffer';

export class WOLService {
  /**
   * Sends a Wake-on-LAN magic packet to a specific MAC address.
   * @param macAddress The MAC address of the TV (format: XX:XX:XX:XX:XX:XX)
   */
  public static wake(macAddress: string): void {
    try {
      // Clean MAC address
      const cleanMac = macAddress.replace(/[: -]/g, '');
      if (cleanMac.length !== 12) {
        throw new Error('Invalid MAC address length');
      }

      // Construct Magic Packet: 6x 0xFF + 16x MAC
      const payload = Buffer.alloc(102);
      for (let i = 0; i < 6; i++) {
        payload[i] = 0xff;
      }

      const macBuffer = Buffer.from(cleanMac, 'hex');
      for (let i = 0; i < 16; i++) {
        macBuffer.copy(payload, (i + 1) * 6);
      }

      // Send via UDP broadcast on port 9
      const socket = dgram.createSocket({ type: 'udp4' });
      socket.bind(0, () => {
        socket.setBroadcast(true);
        socket.send(payload, 0, payload.length, 9, '255.255.255.255', (err) => {
          if (err) console.error('WOL send error:', err);
          socket.close();
        });
      });

    } catch (e) {
      console.error('Wake-on-LAN failed:', e);
    }
  }
}
