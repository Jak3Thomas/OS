import { useEffect, useState } from 'react';
import { Save, Clock, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsAPI } from '../lib/api';

export default function Settings() {
  const [settings, setSettings] = useState({
    maxCoversLunch: 0,
    maxCoversDinner: 80,
    lunchStartTime: '12:00',
    lunchEndTime: '15:00',
    dinnerStartTime: '18:00',
    dinnerEndTime: '23:00',
    isLunchAvailable: false,
    isDinnerAvailable: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await settingsAPI.getDefault();
      setSettings(res.data);
    } catch (error) {
      console.error('Failed to load settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await settingsAPI.updateDefault(settings);
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Restaurant Settings</h1>
        <p className="text-gray-600 mt-2">Configure your service times and capacity</p>
      </div>

      <div className="max-w-4xl">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          {/* Lunch Service */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Lunch Service</h2>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.isLunchAvailable}
                  onChange={(e) =>
                    setSettings({ ...settings, isLunchAvailable: e.target.checked })
                  }
                  className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700">Enable Lunch</span>
              </label>
            </div>

            {settings.isLunchAvailable && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-2" />
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={settings.lunchStartTime}
                    onChange={(e) =>
                      setSettings({ ...settings, lunchStartTime: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-2" />
                    End Time
                  </label>
                  <input
                    type="time"
                    value={settings.lunchEndTime}
                    onChange={(e) =>
                      setSettings({ ...settings, lunchEndTime: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users className="w-4 h-4 inline mr-2" />
                    Max Covers
                  </label>
                  <input
                    type="number"
                    value={settings.maxCoversLunch}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        maxCoversLunch: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    min="0"
                  />
                </div>
              </div>
            )}
          </div>

          <hr className="my-8" />

          {/* Dinner Service */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Dinner Service</h2>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.isDinnerAvailable}
                  onChange={(e) =>
                    setSettings({ ...settings, isDinnerAvailable: e.target.checked })
                  }
                  className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700">Enable Dinner</span>
              </label>
            </div>

            {settings.isDinnerAvailable && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-2" />
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={settings.dinnerStartTime}
                    onChange={(e) =>
                      setSettings({ ...settings, dinnerStartTime: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-2" />
                    End Time
                  </label>
                  <input
                    type="time"
                    value={settings.dinnerEndTime}
                    onChange={(e) =>
                      setSettings({ ...settings, dinnerEndTime: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users className="w-4 h-4 inline mr-2" />
                    Max Covers
                  </label>
                  <input
                    type="number"
                    value={settings.maxCoversDinner}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        maxCoversDinner: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    min="0"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 transition flex items-center gap-2"
            >
              <Save className="w-5 h-5" />
              Save Settings
            </button>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Tips</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Set "Max Covers" to control how many guests you can serve per service</li>
            <li>• Booking widget will automatically prevent overbooking based on these limits</li>
            <li>• For dinner-only restaurants, disable lunch service</li>
            <li>• Changes take effect immediately</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
