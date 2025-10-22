import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminAuthAPI } from "../../api";
import "../styles/AdminLogin.css";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await adminAuthAPI.login({ email, password });
      localStorage.setItem("adminToken", data.token);
      navigate("/admin/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  const handleSignUp = () => {
    // Navigate to admin signup or show message
    alert("Admin registration is restricted. Please contact system administrator.");
  };

  return (
    <div className="signin-wrapper">
      <div className="signin-box">
        <h2>admin login</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <div className="icon">✉</div>
            <input
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <div className="icon">🔒</div>
            <input
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="forgot">
            <a href="#" onClick={(e) => e.preventDefault()}>forgot password?</a>
          </div>

          <div className="btn-group">
            <button type="submit" className="btn primary">
              login
            </button>
            <button type="button" className="btn secondary" onClick={handleSignUp}>
              sign up
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;