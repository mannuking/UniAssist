import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Header() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: unreadCount } = useQuery({
    queryKey: ["/api/notifications/mock-user-123/unread-count"],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // TODO: Implement global search functionality
      console.log("Searching for:", searchQuery);
    }
  };

  return (
    <header className="bg-surface shadow-sm border-b border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Dashboard</h1>
          <p className="text-text-secondary">Welcome back! Here's your academic overview</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative">
            <i className="fas fa-search absolute left-3 top-3 text-text-secondary"></i>
            <Input
              type="text"
              placeholder="Search documents, subjects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-64 focus:ring-2 focus:ring-primary focus:border-transparent"
              data-testid="search-input"
            />
          </form>
          
          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="relative p-2 text-text-secondary hover:text-text-primary"
            data-testid="notifications-button"
          >
            <i className="fas fa-bell"></i>
            {unreadCount?.count > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full text-xs text-white flex items-center justify-center">
                {unreadCount.count > 9 ? "9+" : unreadCount.count}
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
