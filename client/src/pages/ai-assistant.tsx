import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Send, 
  Bot, 
  User, 
  BookOpen, 
  TrendingUp, 
  FileText, 
  Calendar,
  GraduationCap,
  Clock,
  Star,
  Download,
  Bell,
  ChevronRight
} from "lucide-react";

interface ChatMessage {
  id: string;
  message: string;
  response: string;
  intent: string;
  confidence: number;
  processingTime: number;
  createdAt: string;
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  action: string;
  color: string;
}

export default function AIAssistant() {
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("chat");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Mock user ID - in production this would come from authentication
  const userId = "mock-user-123";
  const rollNumber = "21BCE1234";

  // Fetch chat messages
  const { data: chatMessages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/chat", userId],
  });

  // Fetch user data
  const { data: user } = useQuery({
    queryKey: ["/api/user", rollNumber],
  });

  // Fetch dashboard stats
  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats", userId],
  });

  // Fetch subject suggestions
  const { data: suggestions = [] } = useQuery({
    queryKey: ["/api/subjects/suggestions", userId, 8],
  });

  // Fetch results and analysis
  const { data: resultsData } = useQuery({
    queryKey: ["/api/results", userId],
  });

  // Fetch recent documents
  const { data: recentDocs = [] } = useQuery({
    queryKey: ["/api/documents/recent", 5],
  });

  // Fetch notifications
  const { data: notifications = [] } = useQuery({
    queryKey: ["/api/notifications", userId],
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      return await apiRequest("/api/chat", "POST", { userId, message: messageText });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat", userId] });
      setMessage("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sendMessageMutation.isPending) return;
    sendMessageMutation.mutate(message.trim());
  };

  const handleQuickAction = (action: string) => {
    setMessage(action);
    sendMessageMutation.mutate(action);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const quickActions: QuickAction[] = [
    {
      id: "subjects",
      title: "Subject Recommendations",
      description: "Get personalized subject suggestions for next semester",
      icon: <BookOpen className="w-5 h-5" />,
      action: "What subjects should I take next semester?",
      color: "bg-blue-500"
    },
    {
      id: "results",
      title: "Performance Analysis",
      description: "Analyze your academic performance and trends",
      icon: <TrendingUp className="w-5 h-5" />,
      action: "Show my academic performance analysis",
      color: "bg-green-500"
    },
    {
      id: "documents",
      title: "Find Documents",
      description: "Search notices, circulars, and announcements",
      icon: <FileText className="w-5 h-5" />,
      action: "Show me recent notices and documents",
      color: "bg-purple-500"
    },
    {
      id: "papers",
      title: "Previous Papers",
      description: "Find previous year question papers",
      icon: <GraduationCap className="w-5 h-5" />,
      action: "Find previous year question papers",
      color: "bg-orange-500"
    },
    {
      id: "calendar",
      title: "Important Dates",
      description: "Check upcoming exams and events",
      icon: <Calendar className="w-5 h-5" />,
      action: "What are the upcoming important dates?",
      color: "bg-red-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">UniAssist</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Your AI Academic Assistant</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Online
              </Badge>
              {user && (
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{rollNumber}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Semester {(user as any).semester || 7}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="chat" className="flex items-center space-x-2">
              <Bot className="w-4 h-4" />
              <span>AI Chat</span>
            </TabsTrigger>
            <TabsTrigger value="subjects" className="flex items-center space-x-2">
              <BookOpen className="w-4 h-4" />
              <span>Subjects</span>
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>Results</span>
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Documents</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center space-x-2">
              <Bell className="w-4 h-4" />
              <span>Notifications</span>
            </TabsTrigger>
          </TabsList>

          {/* AI Chat Tab */}
          <TabsContent value="chat" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Quick Actions Sidebar */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {quickActions.map((action) => (
                      <Button
                        key={action.id}
                        variant="outline"
                        className="w-full justify-start text-left h-auto p-3"
                        onClick={() => handleQuickAction(action.action)}
                        data-testid={`quick-action-${action.id}`}
                      >
                        <div className={`w-8 h-8 rounded-lg ${action.color} flex items-center justify-center mr-3`}>
                          {action.icon}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{action.title}</div>
                          <div className="text-xs text-gray-500 mt-1">{action.description}</div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </Button>
                    ))}
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                {stats && (
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle className="text-lg">Quick Stats</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">CGPA</span>
                        <Badge variant="secondary">{(stats as any).cgpa}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Credits</span>
                        <Badge variant="secondary">{(stats as any).creditsCompleted}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Subjects</span>
                        <Badge variant="secondary">{(stats as any).subjectsCompleted}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Chat Interface */}
              <div className="lg:col-span-3">
                <Card className="h-[600px] flex flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Bot className="w-5 h-5 text-blue-600" />
                      <span>AI Assistant</span>
                      <Badge variant="outline" className="ml-auto">Powered by Gemini 2.5-flash</Badge>
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="flex-1 flex flex-col">
                    {/* Messages */}
                    <ScrollArea className="flex-1 pr-4">
                      <div className="space-y-4">
                        {/* Welcome message */}
                        {(chatMessages as ChatMessage[]).length === 0 && (
                          <div className="flex items-start space-x-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-blue-100 text-blue-600">
                                <Bot className="w-4 h-4" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                              <p className="text-sm">
                                Hi! I'm UniAssist, your AI academic assistant. I can help you with:
                              </p>
                              <ul className="text-sm mt-2 space-y-1 text-gray-600 dark:text-gray-400">
                                <li>• Subject recommendations for your next semester</li>
                                <li>• Academic performance analysis and insights</li>
                                <li>• Finding documents, notices, and previous papers</li>
                                <li>• Important dates and calendar events</li>
                                <li>• General academic guidance and support</li>
                              </ul>
                              <p className="text-sm mt-2">What would you like to know about today?</p>
                            </div>
                          </div>
                        )}

                        {/* Chat messages */}
                        {(chatMessages as ChatMessage[]).map((msg: ChatMessage) => (
                          <div key={msg.id} className="space-y-4">
                            {/* User message */}
                            <div className="flex items-start space-x-3 justify-end">
                              <div className="bg-blue-600 text-white rounded-lg p-3 max-w-xs lg:max-w-md">
                                <p className="text-sm">{msg.message}</p>
                              </div>
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="bg-blue-600 text-white">
                                  <User className="w-4 h-4" />
                                </AvatarFallback>
                              </Avatar>
                            </div>

                            {/* AI response */}
                            <div className="flex items-start space-x-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="bg-green-100 text-green-600">
                                  <Bot className="w-4 h-4" />
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                                <div className="flex items-center space-x-2 mb-2">
                                  <Badge variant="outline" className="text-xs">
                                    {msg.intent.replace('_', ' ')}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {Math.round(msg.confidence * 100)}% confidence
                                  </Badge>
                                  <span className="text-xs text-gray-500 flex items-center">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {msg.processingTime}ms
                                  </span>
                                </div>
                                <div className="text-sm whitespace-pre-wrap">{msg.response}</div>
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Loading indicator */}
                        {sendMessageMutation.isPending && (
                          <div className="flex items-start space-x-3">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className="bg-green-100 text-green-600">
                                <Bot className="w-4 h-4" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                <span className="text-xs text-gray-500 ml-2">AI is thinking...</span>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div ref={messagesEndRef} />
                      </div>
                    </ScrollArea>

                    <Separator className="my-4" />

                    {/* Message input */}
                    <form onSubmit={handleSendMessage} className="flex space-x-2">
                      <Input
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Ask me anything about your academics..."
                        disabled={sendMessageMutation.isPending}
                        className="flex-1"
                        data-testid="chat-input"
                      />
                      <Button 
                        type="submit" 
                        disabled={!message.trim() || sendMessageMutation.isPending}
                        data-testid="send-message"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Subject Suggestions Tab */}
          <TabsContent value="subjects">
            <Card>
              <CardHeader>
                <CardTitle>Subject Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                {(suggestions as any[]).length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(suggestions as any[]).slice(0, 6).map((suggestion: any) => (
                      <Card key={suggestion.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-sm">{suggestion.subjects?.name}</h3>
                            <Badge variant="secondary">{Math.round(parseFloat(suggestion.score))}%</Badge>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                            {suggestion.subjects?.code}
                          </p>
                          <p className="text-xs text-gray-700 dark:text-gray-300">
                            {suggestion.reasoning}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No subject recommendations available. Ask the AI assistant for personalized suggestions!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  {(resultsData as any)?.analysis ? (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Trend</span>
                        <Badge variant={(resultsData as any).analysis.overallTrend === 'improving' ? 'default' : 'secondary'}>
                          {(resultsData as any).analysis.overallTrend}
                        </Badge>
                      </div>
                      
                      {(resultsData as any).analysis.strengths.length > 0 && (
                        <div>
                          <h4 className="font-medium text-sm mb-2">Strengths</h4>
                          <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                            {(resultsData as any).analysis.strengths.slice(0, 3).map((strength: string, index: number) => (
                              <li key={index} className="flex items-center">
                                <Star className="w-3 h-3 text-yellow-500 mr-2" />
                                {strength}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No performance data available yet.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Results</CardTitle>
                </CardHeader>
                <CardContent>
                  {(resultsData as any)?.results?.length > 0 ? (
                    <div className="space-y-3">
                      {(resultsData as any).results.slice(0, 5).map((result: any) => (
                        <div key={result.id} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                          <span className="text-sm font-medium">{result.subjectCode}</span>
                          <Badge variant={result.marks >= 80 ? 'default' : result.marks >= 60 ? 'secondary' : 'destructive'}>
                            {result.marks}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No results available yet.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>Recent Documents</CardTitle>
              </CardHeader>
              <CardContent>
                {(recentDocs as any[]).length > 0 ? (
                  <div className="space-y-3">
                    {(recentDocs as any[]).map((doc: any) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <FileText className="w-5 h-5 text-blue-600" />
                          <div>
                            <h3 className="font-medium text-sm">{doc.title}</h3>
                            <p className="text-xs text-gray-500">{doc.type} • {doc.publishedAt ? new Date(doc.publishedAt).toLocaleDateString() : 'Recent'}</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No documents available. Ask the AI assistant to search for specific documents!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                {(notifications as any[]).length > 0 ? (
                  <div className="space-y-3">
                    {(notifications as any[]).map((notification: any) => (
                      <div key={notification.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                        <Bell className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div className="flex-1">
                          <h3 className="font-medium text-sm">{notification.title}</h3>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{notification.description}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {new Date(notification.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={notification.priority === 'urgent' ? 'destructive' : 'secondary'}>
                          {notification.priority}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No new notifications.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}