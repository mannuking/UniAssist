interface StatCard {
  label: string;
  value: string;
  change: string;
  icon: string;
  iconBgColor: string;
  iconColor: string;
}

interface StatsCardsProps {
  stats?: {
    cgpa: string;
    creditsCompleted: number;
    totalCredits: number;
    pendingTasks: number;
    nextExam: string;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const defaultStats = {
    cgpa: "8.7",
    creditsCompleted: 156,
    totalCredits: 180,
    pendingTasks: 3,
    nextExam: "5 Days",
  };

  const currentStats = stats || defaultStats;

  const cards: StatCard[] = [
    {
      label: "Current CGPA",
      value: currentStats.cgpa,
      change: "↑ 0.3 from last sem",
      icon: "fas fa-trophy",
      iconBgColor: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Credits Completed",
      value: `${currentStats.creditsCompleted}/${currentStats.totalCredits}`,
      change: `${Math.round((currentStats.creditsCompleted / currentStats.totalCredits) * 100)}% Complete`,
      icon: "fas fa-graduation-cap",
      iconBgColor: "bg-secondary/10",
      iconColor: "text-secondary",
    },
    {
      label: "Pending Tasks",
      value: currentStats.pendingTasks.toString(),
      change: "Assignment due soon",
      icon: "fas fa-tasks",
      iconBgColor: "bg-accent/10",
      iconColor: "text-accent",
    },
    {
      label: "Next Exam",
      value: currentStats.nextExam,
      change: "Data Structures",
      icon: "fas fa-clock",
      iconBgColor: "bg-red-100",
      iconColor: "text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-surface rounded-xl shadow-sm p-6 border border-gray-100"
          data-testid={`stat-card-${index}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm font-medium">{card.label}</p>
              <p className="text-2xl font-semibold text-text-primary mt-1" data-testid={`stat-value-${index}`}>
                {card.value}
              </p>
              <p className="text-xs text-secondary mt-1">{card.change}</p>
            </div>
            <div className={`w-12 h-12 ${card.iconBgColor} rounded-lg flex items-center justify-center`}>
              <i className={`${card.icon} ${card.iconColor}`}></i>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
