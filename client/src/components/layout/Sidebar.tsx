import { User } from "@shared/schema";

interface SidebarProps {
  selectedMenuItem: string;
  onMenuSelect: (menuItem: string) => void;
  user?: User;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: "fas fa-tachometer-alt" },
  { id: "subject-suggester", label: "Subject Suggestioner", icon: "fas fa-lightbulb" },
  { id: "results", label: "Result Analysis", icon: "fas fa-chart-line" },
  { id: "documents", label: "Documents & Notices", icon: "fas fa-file-alt" },
  { id: "papers", label: "Previous Papers", icon: "fas fa-archive" },
  { id: "calendar", label: "Academic Calendar", icon: "fas fa-calendar-alt" },
  { id: "chat", label: "AI Assistant", icon: "fas fa-comments" },
];

export default function Sidebar({ selectedMenuItem, onMenuSelect, user }: SidebarProps) {
  return (
    <div className="w-64 bg-surface shadow-lg flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-graduation-cap text-white text-sm"></i>
          </div>
          <span className="text-xl font-semibold text-text-primary">UniAssist</span>
        </div>
        <p className="text-sm text-text-secondary mt-1">Student Assistant AI</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onMenuSelect(item.id)}
            className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
              selectedMenuItem === item.id
                ? "bg-primary text-white"
                : "text-text-secondary hover:text-text-primary hover:bg-gray-100"
            }`}
            data-testid={`menu-${item.id}`}
          >
            <i className={`${item.icon} w-5`}></i>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <i className="fas fa-user text-gray-600 text-sm"></i>
          </div>
          <div>
            <p className="text-sm font-medium text-text-primary" data-testid="user-name">
              {user ? `${user.firstName} ${user.lastName}` : "John Doe"}
            </p>
            <p className="text-xs text-text-secondary" data-testid="user-roll">
              Roll: {user?.rollNumber || "21BCE1234"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
