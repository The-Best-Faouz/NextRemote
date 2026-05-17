/**
 * Custom hook for interacting with the active TV driver.
 */
import { useState, useEffect } from 'react';
import ConnectionManager from '@services/ConnectionManager';
import { useDeviceStore } from '@store/deviceStore';
import { SmartTV } from '@types';

export const useDriver = (tvId?: string) => {
  const [isConnected, setIsConnected] = useState(ConnectionManager.isConnected());
  const { devices } = useDeviceStore();

  useEffect(() => {
    const unsubscribe = ConnectionManager.addListener((status) => {
      setIsConnected(status);
    });

    if (tvId) {
      const tv = devices.find(d => d.id === tvId);
      if (tv && !ConnectionManager.isConnected()) {
        ConnectionManager.connect(tv);
      }
    }

    return () => {
      unsubscribe();
    };
  }, [tvId, devices]);

  const sendKey = (key: string) => {
    const driver = ConnectionManager.getDriver();
    if (driver) {
      driver.sendKey(key);
    }
  };

  const launchApp = (appId: string) => {
    const driver = ConnectionManager.getDriver();
    if (driver) {
      driver.launchApp(appId);
    }
  };

  const setVolume = (level: number) => {
    const driver = ConnectionManager.getDriver();
    if (driver) {
      driver.setVolume(level);
    }
  };

  return {
    isConnected,
    sendKey,
    launchApp,
    setVolume,
    driver: ConnectionManager.getDriver(),
  };
};
