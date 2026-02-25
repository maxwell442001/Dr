"use client";

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, AlertCircle } from "lucide-react";
import { authenticateAdmin, createAdminSession, saveAdminSession, getAdmins } from "@/lib/admin-auth";
import { showError, showSuccess } from "@/utils/toast";

  const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');

  :root {
    --rp-bg:          #0a0a0f;
    --rp-surface:     #12121a;
    --rp-surface2:   #1a1a25;
    --rp-border:      rgba(0, 255, 255, 0.15);
    --rp-border2:     rgba(0, 255, 255, 0.3);
    --rp-cyan:        #00ffff;
    --rp-cyan-dim:    rgba(0, 255, 255, 0.5);
    --rp-cyan-glow:   rgba(0, 255, 255, 0.4);
    --rp-pink:        #ff00ff;
    --rp-text:        #e0e0e0;
    --rp-text-muted:  #888;
    --rp-font-d:      'Orbitron', sans-serif;
    --rp-font-b:      'Rajdhani', sans-serif;
  }

  body, html { margin: 0; padding: 0; }
  .login-root { 
    font-family: var(--rp-font-b); 
    background: var(--rp-bg);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    position: relative;
  }

  .login-bg {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    background: 
      radial-gradient(ellipse at 20% 80%, rgba(0, 255, 255, 0.08) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 20%, rgba(255, 0, 255, 0.06) 0%, transparent 50%),
      linear-gradient(180deg, #0a0a0f 0%, #0f0f18 100%);
  }

  .login-bg::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
    opacity: 0.03;
    pointer-events: none;
  }

  .login-bg-grid {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: 
      linear-gradient(0deg, transparent 24%, rgba(0, 255, 255, 0.03) 25%, rgba(0, 255, 255, 0.03) 26%, transparent 27%, transparent 74%, rgba(0, 255, 255, 0.03) 75%, rgba(0, 255, 255, 0.03) 76%, transparent 77%, transparent),
      linear-gradient(90deg, transparent 24%, rgba(0, 255, 255, 0.03) 25%, rgba(0, 255, 255, 0.03) 26%, transparent 27%, transparent 74%, rgba(0, 255, 255, 0.03) 75%, rgba(0, 255, 255, 0.03) 76%, transparent 77%, transparent);
    background-size: 50px 50px;
    pointer-events: none;
    z-index: 1;
  }

  .login-container {
    position: relative;
    z-index: 10;
    width: 100%;
    max-width: 420px;
    padding: 20px;
  }

  .glitch {
    font-family: var(--rp-font-d);
    font-size: 52px;
    font-weight: 900;
    color: var(--rp-cyan);
    text-align: center;
    position: relative;
    margin: 0 0 30px;
    text-shadow: 
      0 0 10px var(--rp-cyan-glow),
      0 0 20px var(--rp-cyan-glow),
      0 0 40px var(--rp-cyan-glow);
    animation: glitch-skew 1s infinite linear alternate-reverse;
  }

  .glitch::before,
  .glitch::after {
    content: attr(data-text);
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .glitch::before {
    left: 2px;
    text-shadow: -2px 0 var(--rp-pink);
    clip: rect(44px, 450px, 56px, 0);
    animation: glitch-anim 5s infinite linear alternate-reverse;
  }

  .glitch::after {
    left: -2px;
    text-shadow: -2px 0 var(--rp-cyan);
    clip: rect(44px, 450px, 56px, 0);
    animation: glitch-anim2 5s infinite linear alternate-reverse;
  }

  @keyframes glitch-anim {
    0% { clip: rect(31px, 9999px, 94px, 0); }
    5% { clip: rect(70px, 9999px, 71px, 0); }
    10% { clip: rect(29px, 9999px, 24px, 0); }
    15% { clip: rect(95px, 9999px, 85px, 0); }
    20% { clip: rect(81px, 9999px, 64px, 0); }
    25% { clip: rect(47px, 9999px, 26px, 0); }
    30% { clip: rect(37px, 9999px, 12px, 0); }
    35% { clip: rect(56px, 9999px, 55px, 0); }
    40% { clip: rect(96px, 9999px, 74px, 0); }
    45% { clip: rect(54px, 9999px, 32px, 0); }
    50% { clip: rect(28px, 9999px, 86px, 0); }
    55% { clip: rect(45px, 9999px, 17px, 0); }
    60% { clip: rect(19px, 9999px, 79px, 0); }
    65% { clip: rect(67px, 9999px, 62px, 0); }
    70% { clip: rect(78px, 9999px, 41px, 0); }
    75% { clip: rect(52px, 9999px, 99px, 0); }
    80% { clip: rect(84px, 9999px, 27px, 0); }
    85% { clip: rect(23px, 9999px, 53px, 0); }
    90% { clip: rect(61px, 9999px, 38px, 0); }
    95% { clip: rect(15px, 9999px, 71px, 0); }
    100% { clip: rect(35px, 9999px, 92px, 0); }
  }

  @keyframes glitch-anim2 {
    0% { clip: rect(65px, 9999px, 100px, 0); }
    5% { clip: rect(52px, 9999px, 74px, 0); }
    10% { clip: rect(79px, 9999px, 85px, 0); }
    15% { clip: rect(75px, 9999px, 5px, 0); }
    20% { clip: rect(67px, 9999px, 61px, 0); }
    25% { clip: rect(14px, 9999px, 79px, 0); }
    30% { clip: rect(1px, 9999px, 66px, 0); }
    35% { clip: rect(86px, 9999px, 30px, 0); }
    40% { clip: rect(23px, 9999px, 98px, 0); }
    45% { clip: rect(85px, 9999px, 72px, 0); }
    50% { clip: rect(1px, 9999px, 36px, 0); }
    55% { clip: rect(26px, 9999px, 39px, 0); }
    60% { clip: rect(97px, 9999px, 49px, 0); }
    65% { clip: rect(62px, 9999px, 3px, 0); }
    70% { clip: rect(49px, 9999px, 16px, 0); }
    75% { clip: rect(26px, 9999px, 50px, 0); }
    80% { clip: rect(57px, 9999px, 62px, 0); }
    85% { clip: rect(5px, 9999px, 4px, 0); }
    90% { clip: rect(62px, 9999px, 12px, 0); }
    95% { clip: rect(89px, 9999px, 69px, 0); }
    100% { clip: rect(45px, 9999px, 55px, 0); }
  }

  @keyframes glitch-skew {
    0% { transform: skew(0deg); }
    20% { transform: skew(0deg); }
    21% { transform: skew(1deg); }
    22% { transform: skew(-1deg); }
    23% { transform: skew(0deg); }
    100% { transform: skew(0deg); }
  }

  .card {
    background: linear-gradient(135deg, rgba(18, 18, 26, 0.9) 0%, rgba(26, 26, 37, 0.9) 100%);
    border: 1px solid var(--rp-border);
    border-radius: 20px;
    padding: 40px;
    position: relative;
    overflow: hidden;
    box-shadow: 
      0 20px 60px rgba(0, 0, 0, 0.5),
      0 0 30px rgba(0, 255, 255, 0.1),
      inset 0 1px 0 rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
  }

  .card::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.1), transparent);
    animation: holo-shine 3s infinite;
  }

  @keyframes holo-shine {
    0% { left: -100%; }
    100% { left: 100%; }
  }

  .card::after {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(0, 255, 255, 0.03) 0%, transparent 60%);
    animation: holo-pulse 4s infinite ease-in-out;
    pointer-events: none;
  }

  @keyframes holo-pulse {
    0%, 100% { transform: scale(1); opacity: 0.5; }
    50% { transform: scale(1.1); opacity: 1; }
  }

  .card h2 {
    font-family: var(--rp-font-d);
    font-size: 18px;
    font-weight: 600;
    color: var(--rp-cyan);
    text-align: center;
    margin: 0 0 30px;
    text-transform: uppercase;
    letter-spacing: 4px;
    text-shadow: 0 0 10px var(--rp-cyan-glow);
  }

  .login-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
    position: relative;
    z-index: 1;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-label {
    font-size: 12px;
    font-weight: 700;
    color: var(--rp-cyan);
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .form-input {
    background: rgba(0, 0, 0, 0.4);
    border: 1px solid var(--rp-border);
    border-radius: 8px;
    padding: 14px 16px;
    font-family: var(--rp-font-b);
    font-size: 15px;
    color: var(--rp-text);
    transition: all 0.3s ease;
    position: relative;
  }

  .form-input:focus {
    outline: none;
    border-color: var(--rp-cyan);
    box-shadow: 
      0 0 0 2px rgba(0, 255, 255, 0.1),
      0 0 20px rgba(0, 255, 255, 0.2);
  }

  .form-input::placeholder {
    color: var(--rp-text-muted);
  }

  .form-button {
    background: linear-gradient(135deg, var(--rp-cyan) 0%, #00cccc 100%);
    border: none;
    border-radius: 8px;
    padding: 14px 24px;
    font-family: var(--rp-font-d);
    font-size: 14px;
    font-weight: 700;
    color: #0a0a0f;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 10px;
    text-transform: uppercase;
    letter-spacing: 2px;
    position: relative;
    overflow: hidden;
  }

  .form-button::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
    transition: left 0.5s ease;
  }

  .form-button:hover::before {
    left: 100%;
  }

  .form-button:hover {
    transform: translateY(-2px);
    box-shadow: 
      0 8px 25px rgba(0, 255, 255, 0.4),
      0 0 40px rgba(0, 255, 255, 0.2);
  }

  .form-button:active {
    transform: translateY(0);
  }

  .form-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }

  .error-box {
    background: rgba(255, 0, 85, 0.1);
    border: 1px solid rgba(255, 0, 85, 0.3);
    border-radius: 10px;
    padding: 12px 16px;
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }

  .error-text {
    font-size: 13px;
    color: #ff0055;
    line-height: 1.4;
  }

  .loading {
    opacity: 0.7;
    pointer-events: none;
  }

  .floating {
    position: absolute;
    width: 100px;
    height: 100px;
    border: 1px solid rgba(0, 255, 255, 0.2);
    border-radius: 50%;
    animation: float 6s ease-in-out infinite;
    pointer-events: none;
  }

  .floating-1 {
    top: 10%;
    left: 10%;
    animation-delay: 0s;
  }

  .floating-2 {
    bottom: 15%;
    right: 10%;
    animation-delay: 2s;
    border-color: rgba(255, 0, 255, 0.2);
  }

  @keyframes float {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-20px) rotate(180deg); }
  }
`;

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Trim whitespace
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    try {
      // Authenticate admin
      const result = await authenticateAdmin(trimmedEmail, trimmedPassword);

      if (!result.success) {
        setError(result.message || "Invalid credentials");
        showError(result.message || "Login failed");
        setLoading(false);
        return;
      }

      // Generate token
      const token = btoa(`${result.admin_id}:${Date.now()}:${Math.random()}`);

      // Create session
      await createAdminSession(
        result.admin_id,
        token,
        undefined,
        navigator.userAgent,
        480 // 8 hours
      );

      // Use admin data from login result directly
      const admin = {
        id: result.admin_id,
        username: result.admin_username,
        email: result.admin_email || "",
        role: (result.admin_role || "admin") as "super_admin" | "admin",
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        permissions: []
      };

      saveAdminSession(token, admin);
      showSuccess("Login successful!");
      navigate("/");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An error occurred during login";
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      <style>{CSS}</style>
      <div className="login-bg-grid" />
      
      <div className="login-container">
        <div className="login-card">
          <div className="login-header" style={{ marginBottom: 10 }}>
            <div className="login-icon" style={{ marginBottom: 5 }}>
              <img 
                src="/logo.png" 
                alt="Logo" 
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSIjMUcxRzFHIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMCIvPjxwYXRoIGQ9Ik0xMiAyM2MtNS41OCAwLTEwLTQuNDItMTAtMTBzNC40Mi0xMCAxMC0xMCAxMCA0LjQyIDEwIDEwLTQuNDIgMTAtMTAgMTB6bTAgMmMtMi42NyAwLTggMS4zNC04IDR2MmgyMnYtMmMwLTIuNjYtNS4zMy00LTgtNHoiLz48L3N2Zz4=';
                }}
                style={{ width: "270px", height: "270px", objectFit: "contain", borderRadius: "15px" }}
              />
            </div>
            <h1 className="login-title" style={{ marginTop: 10 }}>RehabPro</h1>
            <p className="login-subtitle">تسجيل دخول المسؤول</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            {error && (
              <div className="error-box">
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <p className="error-text">{error}</p>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">البريد الإلكتروني</label>
              <input
                type="email"
                className="form-input"
                placeholder="أدخل البريد الإلكتروني"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">كلمة المرور</label>
              <input
                type="password"
                className="form-input"
                placeholder="أدخل كلمة المرور"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className={`form-button ${loading ? "loading" : ""}`}
              disabled={loading || !email || !password}
            >
              <LogIn size={18} />
              {loading ? "جاري التحقق..." : "دخول"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
