import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ChatInterfaceProps {
  userId: string;
}

interface ChatMessage {
  id: string;
  message: string;
  response: string;
  createdAt: string;
  intent?: string;
  confidence?: number;
}

interface ChatResponse {
  message: ChatMessage;
  response: {
    text: string;
    intent: string;
    confidence: number;
    processingTime: number;
  };
}

export default function ChatInterface({ userId }: ChatInterfaceProps) {
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages = [] } = useQuery({
    queryKey: ["/api/chat", userId],
    refetchInterval: false,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string): Promise<ChatResponse> => {
      const response = await apiRequest("POST", "/api/chat", {
        userId,
        message,
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["/api/chat", userId],
      });
      setIsTyping(false);
      scrollToBottom();
    },
    onError: (error) => {
      setIsTyping(false);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || sendMessageMutation.isPending) return;

    const message = inputMessage.trim();
    setInputMessage("");
    setIsTyping(true);

    try {
      await sendMessageMutation.mutateAsync(message);
    } catch (error) {
      // Error handling is done in the mutation onError
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hr ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card>
      <CardHeader className="p-4 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
            <i className="fas fa-robot text-primary text-sm"></i>
          </div>
          <div>
            <h3 className="font-medium text-text-primary">AI Assistant</h3>
            <p className="text-xs text-text-secondary">Ask anything about academics</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Chat Messages */}
        <ScrollArea className="h-64 p-4" ref={scrollAreaRef}>
          <div className="space-y-3" data-testid="chat-messages">
            {messages.length === 0 && !isTyping && (
              <div className="text-center py-8 text-text-secondary">
                <i className="fas fa-comments text-3xl mb-3"></i>
                <p className="text-sm">Start a conversation with your AI assistant!</p>
                <p className="text-xs mt-1">Ask about subjects, results, or any academic queries</p>
              </div>
            )}

            {messages.map((message: ChatMessage) => (
              <div key={message.id} className="space-y-3">
                {/* User Message */}
                <div className="flex justify-end">
                  <div className="bg-primary text-white rounded-lg p-3 max-w-xs">
                    <p className="text-sm">{message.message}</p>
                    <p className="text-xs mt-1 opacity-75">
                      {formatTime(message.createdAt)}
                    </p>
                  </div>
                </div>

                {/* AI Response */}
                {message.response && (
                  <div className="flex space-x-2">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <i className="fas fa-robot text-primary text-xs"></i>
                    </div>
                    <div className="bg-gray-100 rounded-lg p-3 max-w-xs">
                      <p className="text-sm text-text-primary whitespace-pre-wrap">
                        {message.response}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-text-secondary">
                          {formatTime(message.createdAt)}
                        </p>
                        {message.confidence && (
                          <span className="text-xs text-text-secondary">
                            {Math.round(message.confidence * 100)}% confident
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {(isTyping || sendMessageMutation.isPending) && (
              <div className="flex space-x-2">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <i className="fas fa-robot text-primary text-xs"></i>
                </div>
                <div className="bg-gray-100 rounded-lg p-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Chat Input */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex space-x-2">
            <Input
              type="text"
              placeholder="Ask me anything..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={sendMessageMutation.isPending}
              className="flex-1 text-sm"
              data-testid="chat-input"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || sendMessageMutation.isPending}
              className="bg-primary hover:bg-primary-dark text-white px-3"
              data-testid="send-message-button"
            >
              {sendMessageMutation.isPending ? (
                <i className="fas fa-spinner fa-spin text-sm"></i>
              ) : (
                <i className="fas fa-paper-plane text-sm"></i>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
