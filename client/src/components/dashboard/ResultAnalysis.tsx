import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ResultAnalysisProps {
  userId: string;
}

export default function ResultAnalysis({ userId }: ResultAnalysisProps) {
  const [selectedSemester, setSelectedSemester] = useState("all");

  const { data: resultsData } = useQuery({
    queryKey: ["/api/results", userId],
  });

  const { data: trendsData } = useQuery({
    queryKey: ["/api/results", userId, "trends"],
  });

  const subjectPerformance = [
    {
      name: "Data Structures",
      code: "CSE2020",
      semester: "Semester 6",
      grade: "A",
      marks: "87/100",
    },
    {
      name: "Database Management",
      code: "CSE2030",
      semester: "Semester 6",
      grade: "A-",
      marks: "82/100",
    },
    {
      name: "Operating Systems",
      code: "CSE2040",
      semester: "Semester 6",
      grade: "B+",
      marks: "76/100",
    },
  ];

  const strengths = ["Programming & Logic", "Mathematics & Statistics"];
  const improvements = ["System Design Concepts", "Theoretical Computer Science"];

  const getGradeColor = (grade: string) => {
    if (grade.startsWith("A")) return "text-secondary";
    if (grade.startsWith("B")) return "text-yellow-600";
    return "text-gray-600";
  };

  const handleExportReport = () => {
    // TODO: Implement PDF export functionality
    console.log("Exporting performance report...");
  };

  return (
    <Card>
      <CardHeader className="border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-semibold text-text-primary">
              Performance Analysis
            </CardTitle>
            <p className="text-text-secondary text-sm mt-1">
              Your academic progress and trends
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Select value={selectedSemester} onValueChange={setSelectedSemester}>
              <SelectTrigger className="w-40" data-testid="semester-select">
                <SelectValue placeholder="Select semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                <SelectItem value="7">Semester 7</SelectItem>
                <SelectItem value="6">Semester 6</SelectItem>
                <SelectItem value="5">Semester 5</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={handleExportReport}
              className="bg-primary hover:bg-primary-dark text-white text-sm"
              data-testid="export-report-button"
            >
              <i className="fas fa-download mr-2"></i>
              Export
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* CGPA Trend Chart Area */}
        <div className="mb-8">
          <h3 className="text-lg font-medium text-text-primary mb-4">CGPA Trend</h3>
          <div 
            className="h-64 bg-gray-50 rounded-lg flex items-center justify-center"
            data-testid="cgpa-chart-placeholder"
          >
            <div className="text-center">
              <i className="fas fa-chart-line text-4xl text-gray-400 mb-2"></i>
              <p className="text-text-secondary">CGPA Trend Chart</p>
              <p className="text-xs text-text-secondary mt-1">
                Interactive chart showing semester-wise CGPA progression
              </p>
              {trendsData && (
                <div className="mt-4 text-sm">
                  <p>Latest trends: {trendsData.length} semesters tracked</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-text-primary mb-4">Subject Performance</h3>
            <div className="space-y-3">
              {subjectPerformance.map((subject, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  data-testid={`subject-performance-${index}`}
                >
                  <div>
                    <p className="font-medium text-text-primary text-sm">{subject.name}</p>
                    <p className="text-xs text-text-secondary">
                      {subject.code} • {subject.semester}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${getGradeColor(subject.grade)}`}>
                      {subject.grade}
                    </p>
                    <p className="text-xs text-text-secondary">{subject.marks}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-text-primary mb-4">
              Strengths & Areas to Improve
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-secondary mb-2">
                  <i className="fas fa-thumbs-up mr-2"></i>
                  Strong Areas
                </h4>
                <div className="space-y-2">
                  {strengths.map((strength, index) => (
                    <div 
                      key={index} 
                      className="flex items-center space-x-2"
                      data-testid={`strength-${index}`}
                    >
                      <div className="w-2 h-2 bg-secondary rounded-full"></div>
                      <span className="text-sm text-text-secondary">{strength}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-accent mb-2">
                  <i className="fas fa-exclamation-triangle mr-2"></i>
                  Focus Areas
                </h4>
                <div className="space-y-2">
                  {improvements.map((improvement, index) => (
                    <div 
                      key={index} 
                      className="flex items-center space-x-2"
                      data-testid={`improvement-${index}`}
                    >
                      <div className="w-2 h-2 bg-accent rounded-full"></div>
                      <span className="text-sm text-text-secondary">{improvement}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
