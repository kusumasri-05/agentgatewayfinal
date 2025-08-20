import React, { useState } from "react";
import { Bell, Search, Moon, Sun, Menu } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuthContext } from "../../context/useAuthContext";

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const { removeSession }: any = useAuthContext();
  const { theme, toggleTheme } = useTheme();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sticky top-0 z-10">
      <div className="flex items-center md:w-1/3">
        <button
          className="md:hidden mr-4 text-gray-500 hover:text-gray-700 focus:outline-none"
          onClick={toggleSidebar}
        >
          <Menu size={24} />
        </button>
        <span className="ml-2 control-tower-text font-bold text-gray-900 dark:text-white whitespace-nowrap bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
          Control Tower
        </span>
      </div>

      <div className="flex items-center space-x-4">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none"
          aria-label="Toggle theme"
        >
          {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none"
            aria-label="View notifications"
          >
            <Bell size={20} />
            <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-error-500 border-2 border-white"></span>
          </button>
        </div>

        {/* User profile */}
        <div className="relative flex items-center">
          <button
            className="flex items-center focus:outline-none"
            onClick={() => setShowDropdown((prev) => !prev)}
            type="button"
          >
            <img
              className="h-8 w-8 rounded-full object-cover"
              src="https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100"
              alt="User profile"
            />
            <span className="hidden md:block ml-2 text-sm font-medium text-gray-700">
              Admin
            </span>
          </button>
          {showDropdown && (
            <div
              className="absolute right-0 w-40 bg-white border border-gray-200 rounded shadow-lg z-20"
              style={{ marginTop: "80px" }}
            >
              <button
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={removeSession}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
