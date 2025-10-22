import React, { useState } from "react";
import "../styles/Signup.css";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../../api";
import { Alert, ToastAlert } from "./Alert";
import { useAlert } from "./useAlert";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { alert, toast, showSuccessToast, showErrorToast, closeAlert, closeToast } = useAlert();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authAPI.login({ email, password });
      localStorage.setItem("token", res.data.token);
      showSuccessToast("Logged in successfully!");
      
      // Navigate after a short delay to let user see the success message
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (err) {
      console.error(err);
      showErrorToast(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <>
      <div className="signin-wrapper">
        <div className="signin-box">
          <h2>login</h2>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <FaEnvelope className="icon" />
              <input
                type="email"
                placeholder="Email id"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="input-group">
              <FaLock className="icon" />
              <input
                type="password"
                placeholder="Password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="forgot">
              <a href="/forgot-password">forgot password?</a>
            </div>

            <div className="btn-group">
              <button type="submit" className="btn primary">login</button>
              <button
                type="button"
                className="btn secondary"
                onClick={() => navigate("/signup")}
              >
                sign up
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Only render ToastAlert since we're using toast methods */}
      <ToastAlert
        type={toast.type}
        message={toast.message}
        show={toast.show}
        onClose={closeToast}
      />
    </>
  );
}

export default Login;