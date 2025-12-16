import React, { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { apiFetch } from "@/lib/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DailyData {
  date: string;
  count: number;
}

interface AnalyticsState {
  startDate: string;
  endDate: string;
  dailyStreak: number | null;
  dailyData: DailyData[];
  loading: boolean;
  error: string | null;
}

const Analytics: React.FC = () => {
  const [state, setState] = useState<AnalyticsState>(() => {
    // Initialize with last 30 days
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);

    const formatDate = (d: Date) => d.toISOString().split("T")[0];

    return {
      startDate: formatDate(thirtyDaysAgo),
      endDate: formatDate(today),
      dailyStreak: null,
      dailyData: [],
      loading: false,
      error: null,
    };
  });

  // Fetch daily streak on mount and when dates change
  useEffect(() => {
    fetchDailyStreak();
  }, []);

  const fetchDailyStreak = async () => {
    if (!state.startDate || !state.endDate) {
      setState((prev) => ({
        ...prev,
        error: "Start date and end date are required",
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      loading: true,
      error: null,
    }));

    try {
      // Convert YYYY-MM-DD format to ISO 8601 datetime format (YYYY-MM-DDTHH:MM:SSZ)
      const convertToISO = (dateStr: string) => {
        const date = new Date(dateStr + "T00:00:00Z");
        return date.toISOString();
      };

      const params = new URLSearchParams({
        startDate: convertToISO(state.startDate),
        endDate: convertToISO(state.endDate),
      });

      const response = await apiFetch(`api/Users/count-user-daily-streak?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      console.debug("Daily streak API response:", data);

      // Handle different response formats
      let streak = null;
      let dailyData: DailyData[] = [];

      if (typeof data === "number") {
        streak = data;
      } else if (Array.isArray(data)) {
        // If response is an array, process each day
        streak = data.length;

        // Extract counts from API response
        const dataMap = new Map<string, number>();
        data.forEach((item: any, index: number) => {
          let count = 0;
          if (typeof item === "number") {
            count = item;
          } else if (item?.count !== undefined) {
            count = item.count;
          } else if (item?.activityCount !== undefined) {
            count = item.activityCount;
          } else if (item?.activities !== undefined) {
            count = item.activities;
          } else if (item?.value !== undefined) {
            count = item.value;
          }

          // Try to get date from item or calculate from start date
          let dateStr = "";
          if (item?.date) {
            dateStr = item.date.split("T")[0];
          } else {
            const startDateObj = new Date(state.startDate);
            const currentDate = new Date(startDateObj);
            currentDate.setDate(currentDate.getDate() + index);
            dateStr = currentDate.toISOString().split("T")[0];
          }

          dataMap.set(dateStr, count);
        });

        // Generate full date range from startDate to endDate
        const startDateObj = new Date(state.startDate);
        const endDateObj = new Date(state.endDate);
        endDateObj.setHours(23, 59, 59, 999); // Ensure end date is inclusive

        // Build array with all dates in range
        const currentDate = new Date(startDateObj);
        while (currentDate <= endDateObj) {
          const dateStr = currentDate.toISOString().split("T")[0];
          const count = dataMap.get(dateStr) || 0;
          dailyData.push({ date: dateStr, count });
          currentDate.setDate(currentDate.getDate() + 1);
        }
      } else if (data?.streak !== undefined) {
        streak = data.streak;
      } else if (data?.dailyStreak !== undefined) {
        streak = data.dailyStreak;
      } else if (data?.count !== undefined) {
        streak = data.count;
      } else {
        console.warn("Unexpected API response format. Keys:", Object.keys(data), "Full response:", data);
      }

      setState((prev) => ({
        ...prev,
        dailyStreak: streak,
        dailyData,
        loading: false,
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: `Failed to fetch daily streak: ${err instanceof Error ? err.message : "Unknown error"}`,
        loading: false,
        dailyStreak: null,
        dailyData: [],
      }));
    }
  };

  const handleDateChange = (field: "startDate" | "endDate", value: string) => {
    setState((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFetch = () => {
    fetchDailyStreak();
  };

  const [searchQuery, setSearchQuery] = useState("");

  const filteredDailyData = state.dailyData.filter((day) =>
    day.date.includes(searchQuery)
  );

  const displayedData = searchQuery ? filteredDailyData : state.dailyData.slice(0, 3);

  return (
    <TooltipProvider>
      <div className="space-y-3 w-full max-w-2xl mx-auto px-2 sm:px-4">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-sm sm:text-base font-semibold mb-0.5 bg-gradient-to-r from-electric-teal to-cyber-blue bg-clip-text text-transparent">
          Daily Streak Analytics
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-normal">
          Track your activity streak between two dates.
        </p>
      </div>

      {/* About Daily Streak */}
      <Card className="shadow-sm">
        <CardContent className="pt-3 pb-3 sm:pt-2 sm:pb-2 px-3 sm:px-6">
          <div className="text-xs sm:text-[12px] leading-relaxed sm:leading-tight text-foreground/75 space-y-1 sm:space-y-0.5">
            <p className="text-xs sm:text-[12px] font-medium text-foreground/90">About Daily Streak</p>
            <p className="text-xs sm:text-[12px]">
              Your daily streak represents the number of consecutive days you've been active within the selected date range.
            </p>
            <p className="text-xs sm:text-[12px]">
              Select a start date and end date, then click "Get Streak" to calculate your activity streak.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Streak Calculator Card */}
      <Card className="shadow-sm">
        <CardHeader className="pb-2 sm:pb-2 px-3 sm:px-6">
          <CardTitle className="flex items-center gap-2 text-xs sm:text-sm">
            <Calendar className="h-4 w-4 text-electric-teal flex-shrink-0" />
            Streak Calculator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-3 sm:px-6">
          {/* Date Range Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            <div>
              <label className="block text-xs font-medium mb-1 text-foreground">
                Start Date
              </label>
              <Input
                type="date"
                value={state.startDate}
                onChange={(e) => handleDateChange("startDate", e.target.value)}
                className="w-full text-xs h-9 sm:h-8"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-foreground">
                End Date
              </label>
              <Input
                type="date"
                value={state.endDate}
                onChange={(e) => handleDateChange("endDate", e.target.value)}
                className="w-full text-xs h-9 sm:h-8"
              />
            </div>
          </div>

          {/* Fetch Button */}
          <div className="flex gap-2 w-full">
            <Button
              onClick={handleFetch}
              disabled={state.loading}
              className="bg-electric-teal hover:bg-electric-teal/90 h-9 sm:h-8 text-xs px-3 sm:px-4 flex-1 sm:flex-none"
            >
              {state.loading ? "Loading..." : "Get Streak"}
            </Button>
          </div>

          {/* Error Message */}
          {state.error && (
            <div className="p-2 sm:p-3 rounded bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs sm:text-sm text-red-700 dark:text-red-400 break-words">
              {state.error}
            </div>
          )}

          {/* Daily Streak Result */}
          {state.dailyStreak !== null && (
            <div className="p-4 sm:p-3 rounded-lg bg-gradient-to-br from-electric-teal/10 to-neural-blue/10 border border-electric-teal/20 text-center">
              <div className="text-4xl sm:text-3xl font-bold text-electric-teal mb-2 sm:mb-1">
                {state.dailyStreak}
              </div>
              <div className="text-xs sm:text-sm text-foreground/70 font-medium">
                Day{state.dailyStreak !== 1 ? "s" : ""} Streak
              </div>
              <div className="text-xs text-foreground/60 mt-2 sm:mt-1 break-words">
                From {state.startDate} to {state.endDate}
              </div>
            </div>
          )}

          {/* Loading State */}
          {state.loading && (
            <div className="text-center py-6 sm:py-4">
              <div className="inline-block">
                <div className="animate-spin h-8 w-8 sm:h-6 sm:w-6 border-2 border-electric-teal border-t-transparent rounded-full"></div>
              </div>
              <p className="text-xs sm:text-sm text-foreground/70 mt-3 sm:mt-2">Fetching your daily streak...</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Heatmap */}
      {state.dailyData.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader className="pb-2 px-3 sm:px-6">
            <CardTitle className="text-xs sm:text-sm">Streak Heatmap</CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
                <div className="grid grid-cols-7 gap-0.5 sm:gap-1 pb-2">
                  {state.dailyData.map((day, idx) => {
                    // Normalize count to a 0-1 value for color intensity
                    const maxCount = Math.max(...state.dailyData.map(d => d.count), 1);
                    const intensity = day.count / maxCount;

                    // Color progression using Anansi theme colors
                    let bgColor = "bg-gray-100 dark:bg-gray-800";

                    if (intensity === 0) {
                      bgColor = "bg-gray-100 dark:bg-gray-800";
                    } else if (intensity <= 0.2) {
                      bgColor = "bg-blue-200/40 dark:bg-blue-900/30";
                    } else if (intensity <= 0.4) {
                      bgColor = "bg-blue-300/60 dark:bg-blue-800/50";
                    } else if (intensity <= 0.6) {
                      bgColor = "bg-cyan-400/70 dark:bg-cyan-700/60";
                    } else if (intensity <= 0.8) {
                      bgColor = "bg-teal-400/80 dark:bg-teal-600/70";
                    } else {
                      bgColor = "bg-electric-teal/90 dark:bg-electric-teal/80";
                    }

                    return (
                      <Tooltip key={idx}>
                        <TooltipTrigger asChild>
                          <div
                            className={`w-6 h-6 sm:w-8 sm:h-8 rounded-sm flex items-center justify-center transition-all hover:scale-110 hover:shadow-md ${bgColor}`}
                          >
                            <span className="text-xs sm:text-sm font-semibold text-foreground/80">{day.count > 0 ? day.count : ""}</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-xs space-y-0.5">
                            <div className="font-semibold">{day.date}</div>
                            <div className="text-foreground/80">
                              {day.count} {day.count === 1 ? 'activity' : 'activities'}
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              <div className="mt-3 flex gap-2 sm:gap-3 text-xs sm:text-sm text-foreground/70 flex-wrap">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm bg-gray-100 dark:bg-gray-800"></div>
                  <span className="text-xs">None</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm bg-blue-200/40 dark:bg-blue-900/30"></div>
                  <span className="text-xs">Low</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm bg-cyan-400/70 dark:bg-cyan-700/60"></div>
                  <span className="text-xs">Medium</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm bg-electric-teal/90 dark:bg-electric-teal/80"></div>
                  <span className="text-xs">High</span>
                </div>
              </div>
          </CardContent>
        </Card>
      )}

      {/* Chart */}
      {state.dailyData.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader className="pb-2 px-3 sm:px-6">
            <div className="flex flex-col gap-1">
              <CardTitle className="text-xs sm:text-sm">Streak Trend</CardTitle>
              <p className="text-xs text-foreground/60">
                {state.startDate} to {state.endDate}
              </p>
            </div>
          </CardHeader>
          <CardContent className="px-0 sm:px-6 pb-2">
            <div className="w-full h-56 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={state.dailyData} margin={{ top: 5, right: 10, left: 40, bottom: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 9 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    interval={Math.ceil(state.dailyData.length / 6) - 1}
                  />
                  <YAxis tick={{ fontSize: 9 }} width={45} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "rgba(0, 0, 0, 0.8)",
                      border: "1px solid #14b8a6",
                      fontSize: "11px",
                    }}
                    labelStyle={{ color: "#fff", fontSize: "11px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    dot={{ fill: "#14b8a6", r: 3 }}
                    activeDot={{ r: 5 }}
                    name="Activity Count"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Daily Data Table */}
      {state.dailyData.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader className="pb-2 px-3 sm:px-6">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-2">
                <div>
                  <CardTitle className="text-xs sm:text-sm">Daily Breakdown</CardTitle>
                  <p className="text-xs text-foreground/60">
                    {state.dailyData.length} days tracked {searchQuery && `(${filteredDailyData.length} matching)`}
                  </p>
                </div>
              </div>
              {state.dailyData.length > 3 && (
                <Input
                  type="text"
                  placeholder="Search dates... (e.g., 2025-01)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs h-8"
                />
              )}
            </div>
          </CardHeader>
          <CardContent className="px-0 sm:px-6">
            <div className="overflow-x-auto px-2 sm:px-0">
              <div className="overflow-y-auto max-h-96 min-w-full">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-muted/50 z-10">
                    <tr className="border-b">
                      <th className="text-left py-2 px-2 font-semibold text-foreground/80 whitespace-nowrap">Date</th>
                      <th className="text-right py-2 px-2 font-semibold text-foreground/80 whitespace-nowrap">Activity Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedData.length > 0 ? (
                      displayedData.map((day, idx) => (
                        <tr key={idx} className="border-b hover:bg-muted/50 transition-colors">
                          <td className="py-2 px-2 text-foreground/90 font-medium whitespace-nowrap">{day.date}</td>
                          <td className="text-right py-2 px-2">
                            <span className="inline-flex items-center justify-center min-w-6 px-2 py-1 rounded-md bg-electric-teal/10 text-electric-teal font-semibold whitespace-nowrap">
                              {day.count}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} className="py-4 px-2 text-center text-foreground/60 text-xs">
                          No dates match your search
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            {!searchQuery && state.dailyData.length > 3 && (
              <div className="mt-2 text-xs text-foreground/60 text-center px-2 sm:px-0">
                Showing 3 of {state.dailyData.length} days. Use search to find more.
              </div>
            )}
          </CardContent>
        </Card>
      )}

      </div>
    </TooltipProvider>
  );
};

export default Analytics;
