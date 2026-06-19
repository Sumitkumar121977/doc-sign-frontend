import { useState, useRef, useEffect } from "react";
import SignatureCanvas from "react-signature-canvas";

function App() {

  const [token, setToken] = useState(null);
  const [loadingToken, setLoadingToken] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const sigRef = useRef();

  // ✅ Load token properly
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken && storedToken !== "undefined") {
      setToken(storedToken);
    }
    setLoadingToken(false);
  }, []);

  // LOGIN
  const handleLogin = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (data.token) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
      } else {
        alert("Login failed ❌");
      }
    } catch (err) {
      console.log(err);
      alert("Server error ❌");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  // FILE
  const handleFile = (e) => {
    setFile(e.target.files[0]);
  };

  // CLEAR SIGN
  const clearSign = () => {
    sigRef.current.clear();
  };

  // SIGN & DOWNLOAD
  const handleSign = async () => {
    if (!file) return alert("Upload PDF first");

    setLoading(true);

    const signature = sigRef.current.toDataURL();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("signature", signature);

    try {
      const res = await fetch("http://localhost:5000/api/sign", {
        method: "POST",
        headers: {
          authorization: token
        },
        body: formData
      });

      const data = await res.json();

      console.log("RESPONSE 👉", data);

      setLoading(false);

      if (data.signedUrl) {
        // ✅ FIX: correct URL handling
        if (data.signedUrl.startsWith("http")) {
          window.open(data.signedUrl);
        } else {
          window.open(`http://localhost:5000/${data.signedUrl}`);
        }
      } else {
        alert("Signing failed ❌");
      }

    } catch (err) {
      console.log(err);
      setLoading(false);
      alert("Server error ❌");
    }
  };

  // ⏳ Wait for token load
  if (loadingToken) {
    return <h2 className="text-center mt-10">Loading...</h2>;
  }

  // LOGIN UI
  if (!token) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded shadow w-80">
          <h2 className="text-xl font-bold mb-4">Login 🔐</h2>

          <input
            className="border p-2 w-full mb-3"
            placeholder="Email"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="border p-2 w-full mb-3"
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleLogin}
            className="bg-blue-500 text-white w-full p-2 rounded"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  // DASHBOARD UI
  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      {/* Navbar */}
      <div className="flex justify-between mb-6">
        <h2 className="text-2xl font-bold">DocSign ✍️</h2>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      <div className="bg-white p-6 rounded shadow max-w-lg mx-auto">

        <h3 className="font-semibold mb-2">Upload PDF</h3>
        <input type="file" onChange={handleFile} className="mb-4" />

        {file && (
          <p className="text-sm mb-3 text-gray-600">
            Selected: {file.name}
          </p>
        )}

        <h3 className="font-semibold mb-2">Draw Signature</h3>
        <SignatureCanvas
          ref={sigRef}
          penColor="black"
          canvasProps={{
            width: 300,
            height: 100,
            className: "border"
          }}
        />

        <div className="flex gap-2 mt-2">
          <button
            onClick={clearSign}
            className="bg-gray-500 text-white px-3 py-1 rounded"
          >
            Clear
          </button>

          <button
            onClick={handleSign}
            className="bg-green-500 text-white px-3 py-1 rounded"
          >
            {loading ? "Signing..." : "Sign & Download"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default App;