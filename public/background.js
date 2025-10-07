
chrome.alarms.onAlarm.addListener((alarm) => {
  console.log('Alarm triggered:', alarm.name);

  chrome.storage.local.get([alarm.name], (result) => {
    const reminderData = result[alarm.name];

    if (reminderData) {
      chrome.notifications.create(alarm.name, {
        type: 'basic',
        iconUrl: 'icon.png',
        title: 'Tab Reminder',
        message: reminderData.message || 'Your reminder is ready!',
        priority: 2,
        requireInteraction: false
      }, (notificationId) => {
        console.log('Notification created:', notificationId);
      });
      chrome.storage.local.remove([alarm.name], () => {
        console.log('Cleaned up reminder data for:', alarm.name);
      });
    }
  });
});

chrome.notifications.onClicked.addListener((notificationId) => {
  console.log('Notification clicked:', notificationId);

  chrome.notifications.clear(notificationId);
});

chrome.notifications.onClosed.addListener((notificationId, byUser) => {
  console.log('Notification closed:', notificationId, 'by user:', byUser);
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'createReminder') {
    const { alarmName, delayInMinutes, message, tabInfo } = request.data;

    chrome.alarms.create(alarmName, {
      delayInMinutes: delayInMinutes
    });

    const reminderData = {
      message: message,
      tabInfo: tabInfo,
      createdAt: Date.now(),
      scheduledFor: Date.now() + (delayInMinutes * 60 * 1000)
    };

    chrome.storage.local.set({ [alarmName]: reminderData }, () => {
      console.log('Reminder stored:', alarmName, reminderData);
      sendResponse({ success: true });
    });

    return true;
  }

  if (request.action === 'getActiveReminders') {
    chrome.alarms.getAll((alarms) => {
      const alarmNames = alarms.map(alarm => alarm.name);

      if (alarmNames.length === 0) {
        sendResponse({ reminders: [] });
        return;
      }

      chrome.storage.local.get(alarmNames, (result) => {
        const reminders = alarms.map(alarm => ({
          alarmName: alarm.name,
          scheduledTime: alarm.scheduledTime,
          ...result[alarm.name]
        }));

        sendResponse({ reminders });
      });
    });

    return true;
  }

  if (request.action === 'cancelReminder') {
    const { alarmName } = request.data;

    chrome.alarms.clear(alarmName, (wasCleared) => {
      if (wasCleared) {
        chrome.storage.local.remove([alarmName], () => {
          console.log('Reminder cancelled:', alarmName);
          sendResponse({ success: true });
        });
      } else {
        sendResponse({ success: false, error: 'Alarm not found' });
      }
    });

    return true;
  }
});

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Tiny Tab Reminder installed successfully!');
  } else if (details.reason === 'update') {
    console.log('Tiny Tab Reminder updated to version', chrome.runtime.getManifest().version);
  }
});
