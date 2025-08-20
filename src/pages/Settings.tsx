import React, { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import {
  Moon,
  Sun,
  Bell,
  Shield,
  Database,
  Users,
  Save,
  Monitor,
} from "lucide-react";

const Settings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [formState, setFormState] = useState({
    notifications: {
      errors: true,
      latencyAlerts: true,
      costAlerts: true,
      dailySummary: false,
    },
    retention: {
      sessionHistory: "30",
      eventLogs: "7",
    },
  });

  const handleNotificationChange = (
    field: keyof typeof formState.notifications
  ) => {
    setFormState({
      ...formState,
      notifications: {
        ...formState.notifications,
        [field]: !formState.notifications[field],
      },
    });
  };

  const handleRetentionChange = (
    field: keyof typeof formState.retention,
    value: string
  ) => {
    setFormState({
      ...formState,
      retention: {
        ...formState.retention,
        [field]: value,
      },
    });
  };

  const handleSaveSettings = () => {
    // In a real app, this would save to a backend
    alert("Settings saved successfully!");
  };

  return (
    <div className="space-y-6">
      <div className="mt-2">
        <div className="relative">
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            <span className="bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
              Settings
            </span>
          </h1>
          <div className="absolute left-0 -bottom-1 h-1 w-16 bg-gradient-to-r from-gray-800 to-gray-500 rounded-full" />
        </div>

        <p className="text-gray-500 mt-1">
          Configure your dashboard preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appearance */}
        <div className="lg:col-span-2 card">
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Monitor size={20} className="mr-2 text-primary-500" />
              Appearance
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Customize how the dashboard looks
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center">
                  <div className="mr-4">
                    {theme === "dark" ? (
                      <Moon size={20} className="text-accent-500" />
                    ) : (
                      <Sun size={20} className="text-warning-500" />
                    )}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-900">
                      Dark Mode
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      Switch between light and dark themes
                    </p>
                  </div>
                </div>
                <button
                  onClick={toggleTheme}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                    theme === "dark" ? "bg-primary-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                      theme === "dark" ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <button className="w-full btn-primary flex items-center justify-center">
              <Save size={16} className="mr-2" />
              Save Settings
            </button>
            <button className="w-full btn-secondary flex items-center justify-center">
              Export Configuration
            </button>
            <button className="w-full btn-secondary flex items-center justify-center">
              Reset to Defaults
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="lg:col-span-2 card">
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Bell size={20} className="mr-2 text-primary-500" />
              Notifications
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Configure when and how you get notified
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">
                    Error Alerts
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    Get notified when errors occur
                  </p>
                </div>
                <button
                  onClick={() => handleNotificationChange("errors")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                    formState.notifications.errors
                      ? "bg-primary-600"
                      : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                      formState.notifications.errors
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">
                    Latency Alerts
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    Get notified on high latency
                  </p>
                </div>
                <button
                  onClick={() => handleNotificationChange("latencyAlerts")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                    formState.notifications.latencyAlerts
                      ? "bg-primary-600"
                      : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                      formState.notifications.latencyAlerts
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">
                    Cost Alerts
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    Get notified on unusual spending
                  </p>
                </div>
                <button
                  onClick={() => handleNotificationChange("costAlerts")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                    formState.notifications.costAlerts
                      ? "bg-primary-600"
                      : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                      formState.notifications.costAlerts
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-sm font-medium text-gray-900">
                    Daily Summary
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    Receive a daily activity report
                  </p>
                </div>
                <button
                  onClick={() => handleNotificationChange("dailySummary")}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                    formState.notifications.dailySummary
                      ? "bg-primary-600"
                      : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                      formState.notifications.dailySummary
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
            </div>
          </div>
        </div>

        {/* Data Retention */}
        <div className="card">
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Database size={20} className="mr-2 text-primary-500" />
              Data Retention
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Configure how long data is stored
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Session History
              </label>
              <select
                value={formState.retention.sessionHistory}
                onChange={(e) =>
                  handleRetentionChange("sessionHistory", e.target.value)
                }
                className="input"
              >
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
                <option value="365">1 year</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Event Logs
              </label>
              <select
                value={formState.retention.eventLogs}
                onChange={(e) =>
                  handleRetentionChange("eventLogs", e.target.value)
                }
                className="input"
              >
                <option value="3">3 days</option>
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          className="btn-primary flex items-center"
          onClick={handleSaveSettings}
        >
          <Save size={16} className="mr-2" />
          Save Settings
        </button>
      </div>
    </div>
  );
};

export default Settings;
