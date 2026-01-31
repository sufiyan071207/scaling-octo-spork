import { BarChart, UploadCloud, CheckCircle, Clock } from "lucide-react";

export default function Dashboard() {
  const stats = [
    { label: "Uploads this month", value: "12", icon: UploadCloud, color: "bg-blue-500" },
    { label: "Clips Published", value: "85", icon: CheckCircle, color: "bg-green-500" },
    { label: "Processing", value: "3", icon: Clock, color: "bg-yellow-500" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-xl shadow-sm flex items-center gap-4">
            <div className={`p-3 rounded-lg ${stat.color} text-white`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-gray-500 text-sm">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="font-medium">Movie "Interstellar" processed</span>
                </div>
                <span className="text-sm text-gray-500">2 hours ago</span>
            </div>
             <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <span className="font-medium">Uploaded "Inception.mp4"</span>
                </div>
                <span className="text-sm text-gray-500">5 hours ago</span>
            </div>
        </div>
      </div>
    </div>
  );
}
