import { useState, useEffect } from "react";
import { Plus, Youtube, Trash2 } from "lucide-react";
import { db } from "../lib/firebase";
import { collection, addDoc, getDocs, deleteDoc, doc, onSnapshot, query, where } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";

export default function Channels() {
  const { currentUser } = useAuth();
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    // In a real app with proper env setup, this would listen to Firestore.
    // Since we are in a sandbox without a real Firebase backend connected securely with auth,
    // onSnapshot might fail or hang if credentials aren't valid.
    // We'll try to set up the listener, but catch errors to show mock data.

    let unsubscribe = () => {};

    try {
        const q = query(collection(db, "channels"), where("userId", "==", currentUser.uid));
        unsubscribe = onSnapshot(q, (snapshot) => {
            const channelsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setChannels(channelsData);
        }, (error) => {
             console.warn("Firestore access failed (expected in mock env):", error);
             // Fallback for demo
             setChannels([
                 { id: "1", name: "My Awesome Channel", subscriberCount: "1.2K", avatar: "https://via.placeholder.com/40" },
                 { id: "2", name: "Gaming Highlights", subscriberCount: "540", avatar: "https://via.placeholder.com/40" }
             ]);
        });
    } catch (e) {
        console.log("Firestore setup error", e);
    }

    return () => unsubscribe();
  }, [currentUser]);

  const connectChannel = async () => {
    setLoading(true);
    // Simulate OAuth flow delay
    setTimeout(async () => {
        const newChannel = {
            name: `New Channel ${Math.floor(Math.random() * 100)}`,
            subscriberCount: "0",
            avatar: "https://via.placeholder.com/40",
            userId: currentUser.uid,
            connectedAt: new Date().toISOString()
        };

        try {
             await addDoc(collection(db, "channels"), newChannel);
        } catch (e) {
            console.warn("Firestore write failed (expected in mock env), using local state");
            // Local state fallback
            setChannels(prev => [...prev, { id: Date.now().toString(), ...newChannel }]);
        }
        setLoading(false);
    }, 1500);
  };

  const removeChannel = async (id) => {
      if (confirm("Are you sure you want to remove this channel?")) {
          try {
              await deleteDoc(doc(db, "channels", id));
          } catch (e) {
              console.warn("Firestore delete failed (expected in mock env), using local state");
              setChannels(prev => prev.filter(c => c.id !== id));
          }
      }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Connected Channels</h1>
        <button
            onClick={connectChannel}
            disabled={loading}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
        >
            <Plus size={20} />
            {loading ? "Connecting..." : "Connect YouTube Channel"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {channels.map((channel) => (
          <div key={channel.id} className="bg-white p-6 rounded-xl shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={channel.avatar} alt={channel.name} className="w-12 h-12 rounded-full" />
              <div>
                <h3 className="font-bold">{channel.name}</h3>
                <p className="text-sm text-gray-500">{channel.subscriberCount} subscribers</p>
              </div>
            </div>
            <button
                onClick={() => removeChannel(channel.id)}
                className="text-gray-400 hover:text-red-500"
            >
                <Trash2 size={20} />
            </button>
          </div>
        ))}

        {channels.length === 0 && !loading && (
            <div className="col-span-full text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                <Youtube size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-600">No channels connected</h3>
                <p className="text-gray-500">Connect a YouTube channel to start publishing clips.</p>
            </div>
        )}
      </div>
    </div>
  );
}
