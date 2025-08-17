import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import StatsCards from "@/components/dashboard/StatsCards";
import SubjectSuggester from "@/components/dashboard/SubjectSuggester";
import ResultAnalysis from "@/components/dashboard/ResultAnalysis";
import ChatInterface from "@/components/dashboard/ChatInterface";
import NotificationFeed from "@/components/dashboard/NotificationFeed";
import QuickActions from "@/components/dashboard/QuickActions";

export default function Dashboard() {
  const [selectedMenuItem, setSelectedMenuItem] = useState("dashboard");
  
  // Mock user ID - in production this would come from authentication
  const userId = "mock-user-123";
  const rollNumber = "21BCE1234";

  const { data: user } = useQuery({
    queryKey: ["/api/user", rollNumber],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats", userId],
  });

  return (
    <div className="flex h-screen overflow-hidden bg-bg-main">
      <Sidebar 
        selectedMenuItem={selectedMenuItem} 
        onMenuSelect={setSelectedMenuItem}
        user={user}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Quick Stats Cards */}
          <StatsCards stats={stats} />
          
          {/* Two Column Layout for Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <SubjectSuggester userId={userId} />
              <ResultAnalysis userId={userId} />
            </div>

            {/* Right Column - Sidebar Content */}
            <div className="space-y-8">
              <ChatInterface userId={userId} />
              <NotificationFeed userId={userId} />
              <QuickActions />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
