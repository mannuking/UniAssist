import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SubjectSuggesterProps {
  userId: string;
}

interface SubjectSuggestion {
  subject: {
    id: string;
    name: string;
    code: string;
    difficulty: string;
    passRate: string;
    credits: number;
    workload: string;
  };
  score: number;
  reasoning: string;
  reviews: {
    count: number;
    averageRating: number;
  };
}

const analysisFactors = [
  {
    label: "Pass Rate Analysis",
    description: "3-5 years historical data",
    icon: "fas fa-chart-bar",
  },
  {
    label: "Academic Performance",
    description: "Your SGPA trends",
    icon: "fas fa-user-graduate",
  },
  {
    label: "Career Alignment",
    description: "AI/ML specialization",
    icon: "fas fa-briefcase",
  },
  {
    label: "Syllabus Overlap",
    description: "<70% overlap check",
    icon: "fas fa-check-double",
  },
];

export default function SubjectSuggester({ userId }: SubjectSuggesterProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: suggestions = [] } = useQuery({
    queryKey: ["/api/subjects/suggestions", userId, "8"], // Semester 8
  });

  const generateSuggestionsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/subjects/suggest", {
        userId,
        semester: 8,
        preferences: {
          careerGoal: "AI/ML",
          difficultyPreference: "moderate",
        },
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/subjects/suggestions", userId, "8"],
      });
      toast({
        title: "Recommendations Generated",
        description: "Your subject suggestions have been updated successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate recommendations. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerateRecommendations = async () => {
    setIsGenerating(true);
    try {
      await generateSuggestionsMutation.mutateAsync();
    } finally {
      setIsGenerating(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "bg-yellow-100 text-yellow-700";
      case "moderate":
        return "bg-green-100 text-green-700";
      case "difficult":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-semibold text-text-primary">
              Subject Suggestioner
            </CardTitle>
            <p className="text-text-secondary text-sm mt-1">
              AI-powered recommendations for next semester
            </p>
          </div>
          <Button
            onClick={handleGenerateRecommendations}
            disabled={isGenerating}
            className="bg-primary hover:bg-primary-dark text-white"
            data-testid="generate-recommendations-button"
          >
            {isGenerating ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Analyzing...
              </>
            ) : (
              <>
                <i className="fas fa-magic mr-2"></i>
                Get Recommendations
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* Analysis Factors Display */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-text-primary mb-4">Analysis Factors</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysisFactors.map((factor, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                data-testid={`analysis-factor-${index}`}
              >
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <i className={`${factor.icon} text-primary text-xs`}></i>
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">{factor.label}</p>
                  <p className="text-xs text-text-secondary">{factor.description}</p>
                </div>
                <div className="ml-auto">
                  <span className="w-3 h-3 bg-secondary rounded-full block"></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Subjects */}
        <div>
          <h3 className="text-lg font-medium text-text-primary mb-4">Recommended Subjects</h3>
          {suggestions.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <i className="fas fa-lightbulb text-4xl mb-4"></i>
              <p>Click "Get Recommendations" to generate personalized subject suggestions</p>
            </div>
          ) : (
            <div className="space-y-3">
              {suggestions.slice(0, 3).map((suggestion: any, index: number) => {
                const subject = suggestion.subjects || suggestion.subject;
                if (!subject) return null;

                return (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4 hover:border-primary transition-colors"
                    data-testid={`subject-suggestion-${index}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-medium text-text-primary">{subject.name}</h4>
                          <Badge variant="secondary" className="text-xs">
                            {subject.code}
                          </Badge>
                          <Badge className={getDifficultyColor(subject.difficulty)}>
                            {subject.difficulty || "Moderate"}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-xs text-text-secondary mb-2">
                          <span>
                            <i className="fas fa-percentage mr-1"></i>
                            {subject.passRate || "85"}% pass rate
                          </span>
                          <span>
                            <i className="fas fa-award mr-1"></i>
                            {subject.credits || 3} credits
                          </span>
                          <span>
                            <i className="fas fa-clock mr-1"></i>
                            {subject.workload || "Medium"} workload
                          </span>
                        </div>
                        <p className="text-sm text-text-secondary">
                          {suggestion.reasoning || "Recommended based on your academic profile and career goals."}
                        </p>
                      </div>
                      <div className="ml-4 text-right">
                        <div className="text-lg font-semibold text-primary">
                          {Math.round(parseFloat(suggestion.score) || 85)}
                        </div>
                        <div className="text-xs text-text-secondary">Match Score</div>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-xs text-text-secondary">
                        <span>
                          <i className="fas fa-users mr-1"></i>
                          {suggestion.reviews?.count || 0} reviews
                        </span>
                        <span>
                          <i className="fas fa-star mr-1 text-yellow-500"></i>
                          {suggestion.reviews?.averageRating?.toFixed(1) || "N/A"}/5
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:bg-primary/10"
                        data-testid={`view-details-${index}`}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
