import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getActivities } from "../services/api";
import { Card, CardContent } from "./ui/card";
import { Search, Filter, ArrowUpDown, ChevronRight, Activity, Flame, Clock } from "lucide-react";
import DashboardSummary from "./DashboardSummary";

const ActivityList = () => {
  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const navigate = useNavigate();

  const fetchActivities = async () => {
    try {
      const response = await getActivities();
      setActivities(response.data);
      setFilteredActivities(response.data);
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  useEffect(() => {
    let result = [...activities];

    // Search filter
    if (searchTerm) {
      result = result.filter(activity => 
        activity.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Type filter
    if (filterType !== "All") {
      result = result.filter(activity => activity.type === filterType);
    }

    // Sorting
    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === "calories") {
      result.sort((a, b) => b.caloriesBurned - a.caloriesBurned);
    } else if (sortBy === "duration") {
      result.sort((a, b) => b.duration - a.duration);
    }

    setFilteredActivities(result);
  }, [searchTerm, filterType, sortBy, activities]);

  const activityTypes = ["All", ...new Set(activities.map(a => a.type))];

  return (
    <div className="space-y-8">
      <DashboardSummary activities={activities} />

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            id="activitySearch"
            name="activitySearch"
            type="text"
            placeholder="Search activities..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#ff6900] transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              id="activityTypeFilter"
              name="activityTypeFilter"
              className="w-full pl-9 pr-8 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#ff6900] appearance-none cursor-pointer"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              {activityTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 md:flex-none">
            <ArrowUpDown className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              id="activitySort"
              name="activitySort"
              className="w-full pl-9 pr-8 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-[#ff6900] appearance-none cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="calories">Most Calories</option>
              <option value="duration">Longest Session</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredActivities.length > 0 ? (
          filteredActivities.map((activity) => (
            <Card
              key={activity.id}
              className="group cursor-pointer hover:shadow-xl border-none transition-all duration-300 rounded-3xl overflow-hidden bg-white shadow-md hover:-translate-y-1"
              onClick={() => navigate(`/activities/${activity.id}`)}
            >
              <CardContent className="p-0">
                <div className="h-2 bg-[#ff6900] w-full transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-orange-50 rounded-2xl group-hover:bg-[#ff6900] transition-colors duration-300">
                      <Activity className="w-6 h-6 text-[#ff6900] group-hover:text-white" />
                    </div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-800 mb-4 group-hover:text-[#ff6900] transition-colors">
                    {activity.type}
                  </h3>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Clock className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-semibold">{activity.duration} min</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Flame className="w-4 h-4 text-orange-500" />
                      <span className="text-sm font-semibold">{activity.caloriesBurned} kcal</span>
                    </div>
                  </div>

                  <div className="flex items-center text-[#ff6900] font-bold text-sm">
                    <span>View Analysis</span>
                    <ChevronRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-600">No activities found</h3>
            <p className="text-gray-400">Try adjusting your filters or search term</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityList;
