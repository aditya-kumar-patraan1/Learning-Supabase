import { useEffect, useState } from "react";
import { supabase } from "./supabase-client.js";

export default function Auth() {
  const [user, setUser] = useState(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    checkUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user || null);
        console.log("Auth event:", event);
        console.log("Session data:", session);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const checkUser = async () => {
    const { data } = await supabase.auth.getUser();
    // console.log("User data:", data.user.email);
    setUser(data.user);
  };

  // 🔐 Signup
  const signUp = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) alert(error.message);
    else alert("Signup successful! Check email if verification ON");
  };

  // 🔐 Login
  const login = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) alert(error.message);
    else {
      alert("Login successful");
      const token = await supabase.auth.getSession();
      console.log("Session token:", token.data.session);
      localStorage.setItem("supabase-session", JSON.stringify(token.data.session.access_token));

    }
  };

  // 🚪 Logout
  const logout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("supabase-session");
    setUser(null);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
          <h1 className="text-2xl font-bold text-center mb-4">Auth</h1>

          <input
            type="email"
            placeholder="Email"
            className="w-full border p-2 mb-2 rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full border p-2 mb-3 rounded"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={login}
            className="w-full bg-blue-600 text-white py-2 rounded mb-2"
          >
            Login
          </button>

          <button
            onClick={signUp}
            className="w-full bg-green-600 text-white py-2 rounded"
          >
            Signup
          </button>
        </div>
      </div>
    );
  }

  // 🟢 User logged in UI
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
      <h1 className="text-xl mb-2">Welcome 🎉</h1>
      <p className="mb-4">{user.email}</p>

      <button
        onClick={logout}
        className="bg-red-500 px-4 py-2 rounded"
      >
        Logout
      </button>
    </div>
  );
}