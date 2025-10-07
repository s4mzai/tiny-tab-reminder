import React, { useState, useEffect } from 'react';
import { Clock, Sun, Moon, Trash2, CheckCircle, AlertCircle } from 'lucide-react';

interface Reminder {
  alarmName: string;
  message: string;
  scheduledTime: number;
  tabInfo: {
    title: string;
    url: string;
  };
}

function App() {
  const [message, setMessage] = useState('');
  const [minutes, setMinutes] = useState('');
  const [activeReminders, setActiveReminders] = useState<Reminder[]>([]);
  const [currentTab, setCurrentTab] = useState<{ title: string; url: string } | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    chrome.storage.local.get('darkMode', (result) => {
      if (result.darkMode !== undefined) {
        setDarkMode(result.darkMode);
      } else {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setDarkMode(isDark);
      }
    });

    getCurrentTab();
    loadActiveReminders();

    const interval = setInterval(loadActiveReminders, 2000);
    return () => clearInterval(interval);
  }, []);

  const getCurrentTab = async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab) {
        setCurrentTab({
          title: tab.title || 'Unknown Tab',
          url: tab.url || ''
        });
      }
    } catch (error) {
      console.error('Error getting current tab:', error);
    }
  };

  const loadActiveReminders = () => {
    chrome.runtime.sendMessage({ action: 'getActiveReminders' }, (response) => {
      if (response && response.reminders) {
        setActiveReminders(response.reminders);
      }
    });
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const minutesValue = parseFloat(minutes);

    if (!message.trim()) {
      showNotification('error', 'Please enter a reminder message');
      return;
    }

    if (isNaN(minutesValue) || minutesValue < 0.5) {
      showNotification('error', 'Minimum time is 0.5 minutes (30 seconds)');
      return;
    }

    if (minutesValue > 525600) {
      showNotification('error', 'Maximum time is 1 year (525600 minutes)');
      return;
    }

    if (!currentTab) {
      showNotification('error', 'Could not get current tab information');
      return;
    }

    setIsLoading(true);

    const alarmName = `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const reminderData = {
      alarmName,
      delayInMinutes: minutesValue,
      message: message.trim(),
      tabInfo: currentTab
    };

    chrome.runtime.sendMessage(
      { action: 'createReminder', data: reminderData },
      (response) => {
        setIsLoading(false);
        if (response && response.success) {
          showNotification('success', `Reminder set for ${minutesValue} minute${minutesValue !== 1 ? 's' : ''}`);
          setMessage('');
          setMinutes('');
          loadActiveReminders();
        } else {
          showNotification('error', 'Failed to create reminder');
        }
      }
    );
  };

  const cancelReminder = (alarmName: string) => {
    chrome.runtime.sendMessage(
      { action: 'cancelReminder', data: { alarmName } },
      (response) => {
        if (response && response.success) {
          showNotification('success', 'Reminder cancelled');
          loadActiveReminders();
        } else {
          showNotification('error', 'Failed to cancel reminder');
        }
      }
    );
  };

  const formatTimeRemaining = (scheduledTime: number) => {
    const now = Date.now();
    const diff = scheduledTime - now;

    if (diff < 0) return 'Triggering...';

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    chrome.storage.local.set({ darkMode: newMode });
  };


  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-black' : 'bg-gradient-to-br from-gray-50 to-gray-100'}`}>
      <div className="">
        <div className="w-full max-w-md mx-auto shadow-2xl bg-white dark:bg-black border border-gray-200 dark:border-gray-800 p-6 transition-all duration-300 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-transparent p-2.5 rounded-xl flex items-center justify-center">
                <img src="/icon.png" alt="" className='w-10 h-10' />
              </div>
              <h1 className="text-2xl font-bold bg-[radial-gradient(circle_at_top_left,_#10b981,_#84cc16,_#14b8a6)]  bg-[length:200%_200%] animate-gradient-move bg-clip-text text-transparent">
                Tiny Tab Reminder
              </h1>
            </div>
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-black border border-gray-200 dark:border-gray-700 hover:scale-105 transition-all duration-200 shadow-sm"
              aria-label="Toggle dark mode"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-yellow-400" />
              ) : (
                <Moon className="w-5 h-5 text-gray-700" />
              )}
            </button>
          </div>

          {notification && (
            <div
              className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
                notification.type === 'success'
                  ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                  : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
              }`}
              role="alert"
            >
              {notification.type === 'success' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <span className="text-sm font-medium">{notification.message}</span>
            </div>
          )}

          {currentTab && (
            <div className="mb-5 p-4 bg-white dark:bg-black rounded-xl border border-green-200 dark:border-green-700 shadow-sm">
              <p className="text-xs font-medium text-green-600 dark:text-green-400 mb-1.5 uppercase tracking-wide">Current Tab</p>
              <p className="text-sm font-semibold truncate text-gray-800 dark:text-white">
                {currentTab.title}
              </p>
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label htmlFor="message" className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                Reminder Message
              </label>
              <input
                id="message"
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g., Check the oven"
                className="w-full px-4 py-3 rounded-xl border border-green-200 dark:border-green-700 bg-white dark:bg-black text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-transparent transition-all duration-200 shadow-sm"
                maxLength={100}
              />
            </div>

            <div>
              <label htmlFor="minutes" className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                Time (minutes)
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <input
                  id="minutes"
                  type="number"
                  step="0.1"
                  min="0.5"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  placeholder="0.5 (minimum)"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-green-200 dark:border-green-700 bg-white dark:bg-black text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-transparent transition-all duration-200 shadow-sm"
                />
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Minimum: 0.5 minutes (30 seconds)
              </p>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="w-full bg-[radial-gradient(circle_at_top_left,_#10b981,_#84cc16,_#14b8a6)]  bg-[length:200%_200%] animate-gradient-move text-white font-bold py-3.5 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? 'Setting Reminder...' : 'Set Reminder'}
            </button>
          </div>

          {activeReminders.length > 0 && (
            <div className="mt-6">
              <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
                Active Reminders ({activeReminders.length})
              </h2>
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {activeReminders.map((reminder) => (
                  <div
                    key={reminder.alarmName}
                    className="p-3.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-850 transition-all duration-200 hover:shadow-md hover:scale-102 flex items-start justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate text-gray-800 dark:text-white">
                        {reminder.message}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1">
                        {reminder.tabInfo?.title || 'Unknown tab'}
                      </p>
                      <p className="text-xs font-bold text-green-600 dark:text-green-400 mt-1.5">
                        ⏱ {formatTimeRemaining(reminder.scheduledTime)}
                      </p>
                    </div>
                    <button
                      onClick={() => cancelReminder(reminder.alarmName)}
                      className="p-2 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 transition-all duration-200 flex-shrink-0 hover:scale-110"
                      aria-label="Cancel reminder"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-center text-gray-500 dark:text-gray-400 leading-relaxed">
              ✨ Reminders trigger Chrome notifications at the scheduled time
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;