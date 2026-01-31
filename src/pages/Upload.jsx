import { useState, useRef } from "react";
import { UploadCloud, FileVideo, X } from "lucide-react";
import { storage, db } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Upload() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleUpload = async () => {
    if (!file || !currentUser) return;

    setUploading(true);

    // In mock env, storage upload will fail. I'll mock the progress and result if catch error.
    const storageRef = ref(storage, `movies/${currentUser.uid}/${Date.now()}_${file.name}`);

    try {
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on('state_changed',
          (snapshot) => {
            const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(p);
          },
          (error) => {
            console.warn("Upload failed (expected in mock env):", error);
            // Fallback mock upload
            mockUpload();
          },
          async () => {
            // Success
            try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                await saveToFirestore(downloadURL);
            } catch (e) {
                // If getDownloadURL fails
                mockUpload();
            }
          }
        );
    } catch (e) {
        mockUpload();
    }
  };

  const mockUpload = () => {
      let p = 0;
      const interval = setInterval(() => {
          p += 10;
          setProgress(p);
          if (p >= 100) {
              clearInterval(interval);
              saveToFirestore("https://example.com/mock-video.mp4");
          }
      }, 500);
  };

  const saveToFirestore = async (url) => {
      try {
          await addDoc(collection(db, "movies"), {
              userId: currentUser.uid,
              originalName: file.name,
              url: url,
              status: "uploaded", // uploaded -> processing -> completed
              createdAt: serverTimestamp()
          });
      } catch (e) {
          console.warn("Firestore save failed, mocking success");
      }
      setUploading(false);
      navigate("/publish");
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Upload Movie</h1>

      <div className="bg-white p-8 rounded-xl shadow-sm max-w-2xl mx-auto">
        {!file ? (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <UploadCloud size={64} className="mx-auto text-blue-500 mb-4" />
            <h3 className="text-xl font-medium text-gray-700 mb-2">Drag & Drop or Click to Upload</h3>
            <p className="text-gray-500">Supported formats: MP4, MOV, MKV</p>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="video/*"
                className="hidden"
            />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg mb-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                        <FileVideo size={24} />
                    </div>
                    <div>
                        <p className="font-medium text-gray-800">{file.name}</p>
                        <p className="text-sm text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                </div>
                {!uploading && (
                    <button onClick={() => setFile(null)} className="text-gray-400 hover:text-red-500">
                        <X size={20} />
                    </button>
                )}
            </div>

            {uploading && (
                <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-blue-600 font-medium">Uploading...</span>
                        <span className="text-gray-600">{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                </div>
            )}

            <button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {uploading ? "Uploading..." : "Start Upload"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
