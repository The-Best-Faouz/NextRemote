/**
 * Custom hook for interacting with the active TV driver.
 */
import { useState, useEffect } from 'react';
import ConnectionManager from '@services/ConnectionManager';
import { useDeviceStore } from '@store/deviceStore';
import { useHistoryStore } from '@store/historyStore';
import { SmartTV } from '@types';

export const useDriver = (tvId?: string) => {
  const [isConnected, setIsConnected] = useState(ConnectionManager.isConnected());
  const { devices } = useDeviceStore();
  const { addEntry } = useHistoryStore();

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
      addEntry({
        tvId: ConnectionManager.getActiveTvId() || 'unknown',
        tvName: ConnectionManager.getActiveTvName() || 'Unknown TV',
        command: `Key: ${key}`,
      });
    }
  };

  const launchApp = (appId: string) => {
    const driver = ConnectionManager.getDriver();
    if (driver) {
      driver.launchApp(appId);
      addEntry({
        tvId: ConnectionManager.getActiveTvId() || 'unknown',
        tvName: ConnectionManager.getActiveTvName() || 'Unknown TV',
        command: `Launch App: ${appId}`,
      });
    }
  };

  const setVolume = (level: number) => {
    const driver = ConnectionManager.getDriver();
    if (driver) {
      driver.setVolume(level);
      addEntry({
        tvId: ConnectionManager.getActiveTvId() || 'unknown',
        tvName: ConnectionManager.getActiveTvName() || 'Unknown TV',
        command: `Set Volume: ${level}`,
      });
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
