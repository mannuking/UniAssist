import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface NotificationFeedProps {
  userId: string;
}

interface Notification {
  id: string;
  title: string;
  description: string;
  type: string;
  priority: string;
  isRead: boolean;
  actionUrl?: string;
  icon?: string;
  createdAt: string;
}

export default function NotificationFeed({ userId }: NotificationFeedProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["/api/notifications", userId],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await apiRequest("POST", `/api/notifications/${notificationId}/read`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/notifications", userId],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/notifications", userId, "unread-count"],
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark notification as read.",
        variant: "destructive",
      });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }

    if (notification.actionUrl) {
      // In a real app, this would use router navigation
      console.log("Navigate to:", notification.actionUrl);
    }
  };

  const getNotificationIcon = (type: string, customIcon?: string) => {
    if (customIcon) return customIcon;

    switch (type) {
      case "assignment":
        return "fas fa-tasks";
      case "exam":
        return "fas fa-file-alt";
      case "notice":
        return "fas fa-bell";
      case "fest":
        return "fas fa-calendar";
      case "result":
        return "fas fa-chart-line";
      default:
        return "fas fa-info-circle";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-500";
      case "high":
        return "bg-accent";
      case "normal":
        return "bg-secondary";
      case "low":
        return "bg-gray-400";
      default:
        return "bg-gray-400";
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Less than an hour ago";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  // Mock notifications if empty (for demonstration)
  const displayNotifications = notifications.length > 0 ? notifications : [
    {
      id: "1",
      title: "New Assignment Posted",
      description: "Database Management Lab Assignment 3 due next Friday",
      type: "assignment",
      priority: "high",
      isRead: false,
      icon: "fas fa-bell",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "2",
      title: "Exam Schedule Released",
      description: "Mid-semester exam timetable is now available",
      type: "exam",
      priority: "normal",
      isRead: false,
      icon: "fas fa-file-alt",
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "3",
      title: "Tech Fest Registration",
      description: "Innovate 2024 registration starts tomorrow",
      type: "fest",
      priority: "normal",
      isRead: true,
      icon: "fas fa-calendar",
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  return (
    <Card>
      <CardHeader className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <CardTitle className="font-medium text-text-primary">Recent Updates</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary text-sm hover:underline"
            data-testid="view-all-notifications"
          >
            View All
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className="h-80">
          {isLoading ? (
            <div className="p-4 text-center">
              <i className="fas fa-spinner fa-spin text-text-secondary mb-2"></i>
              <p className="text-sm text-text-secondary">Loading notifications...</p>
            </div>
          ) : displayNotifications.length === 0 ? (
            <div className="p-4 text-center">
              <i className="fas fa-bell-slash text-3xl text-text-secondary mb-3"></i>
              <p className="text-sm text-text-secondary">No notifications yet</p>
              <p className="text-xs text-text-secondary mt-1">
                You'll see important updates here
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {displayNotifications.map((notification: Notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`flex items-start space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer ${
                    !notification.isRead ? "bg-blue-50" : ""
                  }`}
                  data-testid={`notification-${notification.id}`}
                >
                  <div className="relative">
                    <div className={`w-8 h-8 ${getPriorityColor(notification.priority)}/10 rounded-full flex items-center justify-center flex-shrink-0`}>
                      <i
                        className={`${getNotificationIcon(notification.type, notification.icon)} ${getPriorityColor(notification.priority).replace('bg-', 'text-')} text-xs`}
                      ></i>
                    </div>
                    {!notification.isRead && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <p
                        className={`text-sm font-medium ${
                          notification.isRead ? "text-text-secondary" : "text-text-primary"
                        }`}
                      >
                        {notification.title}
                      </p>
                      {notification.priority === "urgent" && (
                        <Badge variant="destructive" className="text-xs px-1 py-0">
                          URGENT
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-text-secondary mt-1 line-clamp-2">
                      {notification.description}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                      {formatTime(notification.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
