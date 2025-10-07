/// <reference types="vite/client" />

interface Window {
  chrome: typeof chrome;
}

declare namespace chrome {
  namespace tabs {
    interface Tab {
      title?: string;
      url?: string;
    }
    function query(queryInfo: { active: boolean; currentWindow: boolean }): Promise<Tab[]>;
  }

  namespace runtime {
    function sendMessage(message: any, callback?: (response: any) => void): void;
    interface InstalledDetails {
      reason: string;
    }
    interface Manifest {
      version: string;
    }
    function getManifest(): Manifest;
    const onInstalled: {
      addListener(callback: (details: InstalledDetails) => void): void;
    };
    const onMessage: {
      addListener(
        callback: (
          message: any,
          sender: any,
          sendResponse: (response: any) => void
        ) => boolean | void
      ): void;
    };
  }

  namespace alarms {
    interface Alarm {
      name: string;
      scheduledTime: number;
    }
    function create(name: string, alarmInfo: { delayInMinutes: number }): void;
    function getAll(callback: (alarms: Alarm[]) => void): void;
    function clear(name: string, callback: (wasCleared: boolean) => void): void;
    const onAlarm: {
      addListener(callback: (alarm: Alarm) => void): void;
    };
  }

  namespace notifications {
    interface NotificationOptions {
      type: string;
      iconUrl: string;
      title: string;
      message: string;
      priority: number;
      requireInteraction: boolean;
    }
    function create(
      notificationId: string,
      options: NotificationOptions,
      callback?: (notificationId: string) => void
    ): void;
    function clear(notificationId: string): void;
    const onClicked: {
      addListener(callback: (notificationId: string) => void): void;
    };
    const onClosed: {
      addListener(callback: (notificationId: string, byUser: boolean) => void): void;
    };
  }

  namespace storage {
    namespace local {
      function get(keys: string[] | string, callback: (items: { [key: string]: any }) => void): void;
      function set(items: { [key: string]: any }, callback?: () => void): void;
      function remove(keys: string[] | string, callback?: () => void): void;
    }
  }
}
