import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Activity, Flame, Clock, TrendingUp } from 'lucide-react';

const DashboardSummary = ({ activities }) => {
  const stats = React.useMemo(() => {
    const totalCalories = activities.reduce((sum, act) => sum + (act.caloriesBurned || 0), 0);
    const totalDuration = activities.reduce((sum, act) => sum + (act.duration || 0), 0);
    const activityCount = activities.length;
    const avgCalories = activityCount > 0 ? Math.round(totalCalories / activityCount) : 0;

    return [
      {
        title: "Total Calories",
        value: `${totalCalories} kcal`,
        icon: <Flame className="w-6 h-6 text-orange-500" />,
        description: "Energy burned so far",
        bgColor: "bg-orange-50"
      },
      {
        title: "Active Time",
        value: `${totalDuration} min`,
        icon: <Clock className="w-6 h-6 text-blue-500" />,
        description: "Total workout duration",
        bgColor: "bg-blue-50"
      },
      {
        title: "Workouts",
        value: activityCount,
        icon: <Activity className="w-6 h-6 text-green-500" />,
        description: "Completed sessions",
        bgColor: "bg-green-50"
      },
      {
        title: "Avg. Intensity",
        value: `${avgCalories} kcal`,
        icon: <TrendingUp className="w-6 h-6 text-purple-500" />,
        description: "Per session average",
        bgColor: "bg-purple-50"
      }
    ];
  }, [activities]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      {stats.map((stat, index) => (
        <Card key={index} className="border-none shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
          <div className={`${stat.bgColor} p-4 flex items-center justify-between`}>
            <div className="p-2 bg-white rounded-lg shadow-sm">
              {stat.icon}
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-500">{stat.title}</p>
              <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
            </div>
          </div>
          <CardContent className="pt-2 pb-2 px-4">
            <p className="text-xs text-gray-400 font-medium">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default DashboardSummary;
