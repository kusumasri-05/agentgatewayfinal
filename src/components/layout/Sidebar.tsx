import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ListChecks,
  Settings,
  Cloud,
  Bot,
  MessageSquare,
  BarChart2,
  Brain,
  ShieldCheck,
  ChevronDown,
  PanelRightClose,
  PanelLeftClose,
  Scale,
  Crown,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
}

interface NavItem {
  path: string;
  icon: React.ReactNode;
  label: string;
  betaMode?: boolean;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  { path: "/", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
  { path: "/agents", icon: <Bot size={20} />, label: "Agents" },
  { path: "/ll-mlogs", icon: <MessageSquare size={20} />, label: "Logs" },
  { path: "/models", icon: <Brain size={20} />, label: "Models Hub" },
  {
    path: "/sessions",
    icon: <ListChecks size={20} />,
    label: "Sessions",
    betaMode: true,
  },
  {
    path: "",
    icon: <ShieldCheck size={20} />,
    label: "Guardrails",
    children: [
      {
        path: "/guardrails-globalPolicy",
        icon: <Scale size={20} />,
        label: "Global Policy",
      },
      // {
      //   path: "/guardrails-agent",
      //   icon: <Crown size={20} />,
      //   label: "Agents Policy",
      // },
    ],
  },
  {
    path: "/analytics",
    icon: <BarChart2 size={20} />,
    label: "Evaluation",
    betaMode: true,
  },
  { path: "/providers", icon: <Cloud size={20} />, label: "Providers" },
  { path: "/playground", icon: <Crown size={20} />, label: "Agent Gateway",
children: [
      {
        path: "/playground",
        icon: <Scale size={20} />,
        label: "Playground",
      },
      {
        path: "/manage-policy",
        icon: <Scale size={20} />,
        label: "Manage Policy",
      },
    ] },
  
  { path: "/settings", icon: <Settings size={20} />, label: "Settings" },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
    {}
  );

  useEffect(() => {
    navItems.forEach((item) => {
      if (item.children) {
        const anyChildActive = item.children.some(
          (child) => location.pathname === child.path
        );
        if (anyChildActive) {
          setExpandedItems((prev) => ({ ...prev, [item.label]: true }));
        }
      }
    });
  }, [location.pathname]);

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const isParentActive = (item: NavItem): boolean => {
    if (!item.children) return location.pathname === item.path;
    if (isCollapsed) {
      return item.children.some((child) =>
        location.pathname.startsWith(child.path)
      );
    }
    return false;
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-30 transform transition-all duration-300 ease-in-out
        md:relative md:translate-x-0 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 
        ${isCollapsed ? "w-16" : "w-64"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          {!isCollapsed && (
            <img
              src="/logo-dark-svg.svg"
              alt="Logo"
              className="h-7 w-48 mx-auto"
            />
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-gray-700 dark:text-gray-300 mx-auto"
            aria-label="Toggle Sidebar"
          >
            {isCollapsed ? (
              <PanelRightClose size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="px-2 py-4 space-y-1">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.label}>
                {item.children ? (
                  <>
                    <button
                      onClick={() => toggleExpand(item.label)}
                      className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors duration-150
                        ${isParentActive(item)
                          ? "border-l-4 border-primary-500 bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                        }`}
                      aria-expanded={expandedItems[item.label] || false}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
                      {!isCollapsed && (
                        <span className="ml-3 flex justify-between w-full items-center">
                          {item.label}
                          {item.betaMode && (
                            <span className="ml-2 text-xs font-medium px-1.5 py-0.5 rounded-full bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                              Beta
                            </span>
                          )}
                          <ChevronDown
                            size={18}
                            className={`transition-transform duration-200 ${expandedItems[item.label] ? "rotate-180" : ""
                              }`}
                          />
                        </span>
                      )}
                    </button>

                    {!isCollapsed && expandedItems[item.label] && (
                      <ul className="ml-4 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <li key={child.path}>
                            <NavLink
                              to={child.path}
                              className={({ isActive }) =>
                                `flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-150
                                ${isActive
                                  ? "border-l-4 border-primary-500 bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
                                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                                }`
                              }
                              end
                            >
                              <span className="flex-shrink-0">
                                {child.icon}
                              </span>
                              <span className="ml-3">
                                {child.label}
                                {child.betaMode && (
                                  <span className="ml-2 text-xs font-medium px-1.5 py-0.5 rounded-full bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                                    Beta
                                  </span>
                                )}
                              </span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors duration-150
                      ${isActive
                        ? "border-l-4 border-primary-500 bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                      }`
                    }
                    end
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    {!isCollapsed && (
                      <span className="ml-3">
                        {item.label}{" "}
                        {item.betaMode && (
                          <span className="ml-2 text-xs font-medium px-1.5 py-0.5 rounded-full bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                            Beta
                          </span>
                        )}
                      </span>
                    )}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
