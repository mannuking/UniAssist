import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  iconBgColor: string;
  iconColor: string;
  action: () => void;
}

export default function QuickActions() {
  const { toast } = useToast();

  const handleSearchPreviousPapers = () => {
    // TODO: Implement navigation to previous papers page
    toast({
      title: "Feature Coming Soon",
      description: "Previous papers search will be available shortly.",
    });
  };

  const handleDownloadResult = () => {
    // TODO: Implement result download functionality
    toast({
      title: "Feature Coming Soon",
      description: "Result download functionality will be available shortly.",
    });
  };

  const handleCheckCalendar = () => {
    // TODO: Implement navigation to calendar page
    toast({
      title: "Feature Coming Soon",
      description: "Calendar view will be available shortly.",
    });
  };

  const handleSearchDocuments = () => {
    // TODO: Implement navigation to documents search
    toast({
      title: "Feature Coming Soon",
      description: "Document search will be available shortly.",
    });
  };

  const handleViewAnalytics = () => {
    // TODO: Implement navigation to detailed analytics
    toast({
      title: "Feature Coming Soon",
      description: "Detailed analytics view will be available shortly.",
    });
  };

  const handleManageProfile = () => {
    // TODO: Implement navigation to profile management
    toast({
      title: "Feature Coming Soon",
      description: "Profile management will be available shortly.",
    });
  };

  const quickActions: QuickAction[] = [
    {
      id: "search-papers",
      title: "Search Previous Papers",
      description: "Find past exam papers",
      icon: "fas fa-search",
      iconBgColor: "bg-primary/10",
      iconColor: "text-primary",
      action: handleSearchPreviousPapers,
    },
    {
      id: "download-result",
      title: "Download Result",
      description: "Get latest marksheet",
      icon: "fas fa-download",
      iconBgColor: "bg-secondary/10",
      iconColor: "text-secondary",
      action: handleDownloadResult,
    },
    {
      id: "check-calendar",
      title: "Check Calendar",
      description: "Upcoming events & holidays",
      icon: "fas fa-calendar-plus",
      iconBgColor: "bg-accent/10",
      iconColor: "text-accent",
      action: handleCheckCalendar,
    },
    {
      id: "search-documents",
      title: "Search Documents",
      description: "Find notices & circulars",
      icon: "fas fa-file-search",
      iconBgColor: "bg-purple-100",
      iconColor: "text-purple-600",
      action: handleSearchDocuments,
    },
    {
      id: "view-analytics",
      title: "View Analytics",
      description: "Detailed performance report",
      icon: "fas fa-chart-bar",
      iconBgColor: "bg-green-100",
      iconColor: "text-green-600",
      action: handleViewAnalytics,
    },
    {
      id: "manage-profile",
      title: "Manage Profile",
      description: "Update personal information",
      icon: "fas fa-user-cog",
      iconBgColor: "bg-gray-100",
      iconColor: "text-gray-600",
      action: handleManageProfile,
    },
  ];

  return (
    <Card>
      <CardHeader className="p-4 border-b border-gray-100">
        <CardTitle className="font-medium text-text-primary">Quick Actions</CardTitle>
      </CardHeader>

      <CardContent className="p-4 space-y-2">
        {quickActions.map((action) => (
          <Button
            key={action.id}
            onClick={action.action}
            variant="ghost"
            className="w-full flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors justify-start h-auto"
            data-testid={`quick-action-${action.id}`}
          >
            <div className={`w-8 h-8 ${action.iconBgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
              <i className={`${action.icon} ${action.iconColor} text-sm`}></i>
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-text-primary">{action.title}</p>
              <p className="text-xs text-text-secondary">{action.description}</p>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
