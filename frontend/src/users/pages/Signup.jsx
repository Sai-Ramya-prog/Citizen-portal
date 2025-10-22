import React, { useState } from "react";
import "../styles/Signup.css";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../../api";

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
const res = await authAPI.signup({ name, email, password });
      
      alert("Signed up successfully!");
      console.log(res.data); // contains user info + token
      navigate("/login"); // redirect to login page after signup
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="signin-wrapper">
      <div className="signin-box">
        <h2>sign up</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <FaUser className="icon" />
            <input 
              type="text" 
              placeholder="Name" 
              required 
              value={name} 
              onChange={e => setName(e.target.value)} 
            />
          </div>

          <div className="input-group">
            <FaEnvelope className="icon" />
            <input 
              type="email" 
              placeholder="Email id" 
              required 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
            />
          </div>

          <div className="input-group">
            <FaLock className="icon" />
            <input 
              type="password" 
              placeholder="Password" 
              required 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
            />
          </div>

          <div className="btn-group">
            <button type="submit" className="btn primary">sign up</button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => navigate("/login")}
            >
              login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Signup;