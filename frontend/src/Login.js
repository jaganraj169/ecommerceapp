import React, { useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

function Login({ setToken, goToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
  try {
    const formData = new URLSearchParams();
    formData.append("username", email);  // FastAPI expects username
    formData.append("password", password);

    const res = await axios.post(
      `${API}/auth/login`,
      formData,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    localStorage.setItem("token", res.data.access_token);
    setToken(res.data.access_token);

  } catch (error) {
    alert("Invalid Credentials");
  }
};

  return (
    <div style={{ textAlign: "center", marginTop: 100 }}>
      <h2>Login</h2>

      <input
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      /><br /><br />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      /><br /><br />

      <button onClick={handleLogin}>Login</button>

      <br /><br />
      <p>Don't have an account?</p>
      <button onClick={goToRegister}>Register</button>
    </div>
  );
}

export default Login;