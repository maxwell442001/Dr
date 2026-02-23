"use client";

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, AlertCircle } from "lucide-react";
import { authenticateAdmin, createAdminSession, saveAdminSession, getAdmins } from "@/lib/admin-auth";
import { showError, showSuccess } from "@/utils/toast";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');

  :root {
    --rp-bg:          #080C16;
    --rp-surface:     #0F1624;
    --rp-surface2:    #161F32;
    --rp-border:      rgba(255,255,255,0.055);
    --rp-border2:     rgba(255,255,255,0.09);
    --rp-gold:        #C8A84B;
    --rp-gold-bright: #E2C46A;
    --rp-blue:        #4F8EF7;
    --rp-danger:      #F87171;
    --rp-text:        #EEF2FF;
    --rp-text-muted:  #6B7A99;
    --rp-font-d:      'Cairo', sans-serif;
    --rp-font-b:      'Tajawal', sans-serif;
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
  }

  .login-container {
    position: relative;
    width: 100%;
    max-width: 420px;
    padding: 20px;
  }

  .login-bg-grid {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: 
      linear-gradient(0deg, transparent 24%, rgba(200, 168, 75, 0.05) 25%, rgba(200, 168, 75, 0.05) 26%, transparent 27%, transparent 74%, rgba(200, 168, 75, 0.05) 75%, rgba(200, 168, 75, 0.05) 76%, transparent 77%, transparent),
      linear-gradient(90deg, transparent 24%, rgba(200, 168, 75, 0.05) 25%, rgba(200, 168, 75, 0.05) 26%, transparent 27%, transparent 74%, rgba(200, 168, 75, 0.05) 75%, rgba(200, 168, 75, 0.05) 76%, transparent 77%, transparent);
    background-size: 50px 50px;
    pointer-events: none;
    z-index: 0;
  }

  .login-card {
    background: var(--rp-surface);
    border: 1px solid var(--rp-border);
    border-radius: 20px;
    padding: 40px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    position: relative;
    z-index: 1;
  }

  .login-header {
    text-align: center;
    margin-bottom: 10px;
  }

  .login-icon {
    width: 270px;
    height: 270px;
    background: transparent;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 20px;
    box-shadow: none;
  }

  .login-title {
    font-size: 28px;
    font-weight: 900;
    font-family: var(--rp-font-d);
    color: var(--rp-text);
    margin: 10px 0 8px;
    display: inline-block;
    padding: 8px 24px;
    border: 2px solid var(--rp-gold);
    border-radius: 12px;
    background: rgba(200, 168, 75, 0.1);
  }

  .login-subtitle {
    font-size: 13px;
    color: var(--rp-text-muted);
    margin: 0;
  }

  .login-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-label {
    font-size: 12px;
    font-weight: 700;
    color: var(--rp-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .form-input {
    background: var(--rp-surface2);
    border: 1px solid var(--rp-border2);
    border-radius: 10px;
    padding: 12px 16px;
    font-family: var(--rp-font-b);
    font-size: 14px;
    color: var(--rp-text);
    transition: all 0.2s ease;
  }

  .form-input:focus {
    outline: none;
    border-color: var(--rp-gold);
    box-shadow: 0 0 0 3px rgba(200, 168, 75, 0.1);
  }

  .form-button {
    background: linear-gradient(135deg, #C8A84B, #E2C46A);
    border: none;
    border-radius: 10px;
    padding: 12px 20px;
    font-family: var(--rp-font-b);
    font-size: 14px;
    font-weight: 700;
    color: #1a1a1a;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 10px;
  }

  .form-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(200, 168, 75, 0.4);
  }

  .form-button:active {
    transform: translateY(0);
  }

  .form-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .error-box {
    background: rgba(248, 113, 113, 0.1);
    border: 1px solid rgba(248, 113, 113, 0.3);
    border-radius: 10px;
    padding: 12px 16px;
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }

  .error-text {
    font-size: 13px;
    color: #F87171;
    line-height: 1.4;
  }

  .loading {
    opacity: 0.7;
    pointer-events: none;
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
