import { useState, useEffect } from "react";
import { db } from "../lib/firebase";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { Calendar, Play, Upload, CheckCircle } from "lucide-react";

export default function Publish() {
  const { currentUser } = useAuth();
  const [clips, setClips] = useState([]);
  const [selectedClip, setSelectedClip] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    // Use try-catch for mock fallback
    let unsubscribe = () => {};
    try {
        const q = query(collection(db, "clips"), where("userId", "==", currentUser.uid));
        unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setClips(data);
        }, (err) => {
            console.warn("Firestore error (mock mode)", err);
            // Mock data
            setClips([
                { id: "1", title: "Interstellar Clip 1", subtitleText: "This is the first clip.", status: "processed", publishTime: null },
                { id: "2", title: "Interstellar Clip 2", subtitleText: "Second amazing clip.", status: "scheduled", publishTime: new Date().toISOString() }
            ]);
        });
    } catch (e) {
        console.warn("Firestore setup error");
    }
    return () => unsubscribe();
  }, [currentUser]);

  const handleSchedule = async (e) => {
    e.preventDefault();
    if (!selectedClip) return;

    // Update clip in Firestore
    const formData = new FormData(e.target);
    const title = formData.get("title");
    const description = formData.get("description");
    const scheduleTime = formData.get("scheduleTime");

    try {
        await updateDoc(doc(db, "clips", selectedClip.id), {
            title,
            description,
            publishTime: scheduleTime,
            status: "scheduled"
        });
        setSelectedClip(null);
    } catch (err) {
        console.warn("Update failed (mock)", err);
        // Mock update local state
        setClips(prev => prev.map(c => c.id === selectedClip.id ? { ...c, title, status: "scheduled", publishTime: scheduleTime } : c));
        setSelectedClip(null);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Publish & Schedule</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold">Processed Clips</h2>
          {clips.length === 0 && <p className="text-gray-500">No clips found. Upload a movie first.</p>}
          {clips.map(clip => (
            <div
                key={clip.id}
                className={`bg-white p-4 rounded-xl shadow-sm cursor-pointer border-2 transition-colors ${selectedClip?.id === clip.id ? 'border-blue-500' : 'border-transparent hover:border-gray-200'}`}
                onClick={() => setSelectedClip(clip)}
            >
              <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                      <div className="bg-gray-200 w-32 h-20 rounded-lg flex items-center justify-center">
                          <Play size={24} className="text-gray-500" />
                      </div>
                      <div>
                          <h3 className="font-bold text-lg">{clip.title}</h3>
                          <p className="text-sm text-gray-500 line-clamp-2">{clip.subtitleText}</p>
                          <div className="flex items-center gap-2 mt-2">
                              {clip.status === 'scheduled' ? (
                                  <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                      <Calendar size={12} /> Scheduled
                                  </span>
                              ) : (
                                  <span className="flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
                                      <CheckCircle size={12} /> Processed
                                  </span>
                              )}
                          </div>
                      </div>
                  </div>
              </div>
            </div>
          ))}
        </div>

        <div>
            {selectedClip ? (
                <div className="bg-white p-6 rounded-xl shadow-sm sticky top-8">
                    <h2 className="text-xl font-bold mb-6">Schedule Clip</h2>
                    <form onSubmit={handleSchedule} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Video Title</label>
                            <input
                                name="title"
                                type="text"
                                defaultValue={selectedClip.title}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                                name="description"
                                rows="3"
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="#Shorts #Movie"
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Schedule Time</label>
                            <input
                                name="scheduleTime"
                                type="datetime-local"
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                required
                            />
                        </div>
                        <div className="pt-4">
                            <button
                                type="submit"
                                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                            >
                                <Upload size={20} />
                                Schedule Upload
                            </button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="bg-gray-50 p-6 rounded-xl border-2 border-dashed border-gray-200 text-center text-gray-500">
                    Select a clip to schedule
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
