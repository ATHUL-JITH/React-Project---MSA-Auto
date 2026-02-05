// src/Login.jsx
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Mail, Lock, Loader2, ArrowRight } from "lucide-react";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: "http://localhost:5173" },
    });
    if (error) alert(error.message);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Map 'admin' username to a valid email
    let authEmail = email;
    if (email.toLowerCase() === "admin") {
      authEmail = "admin@msa.com";
    }

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email: authEmail, password });
        if (error) throw error;
        if (!data.session) {
          alert("Please check your email to confirm your account.");
          setIsSignUp(false);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password,
        });
        if (error) throw error;
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Red Header Section */}
      <div style={styles.topSection}>
        <div style={styles.brandBubble}>
          <span style={{ fontSize: "24px" }}>🚗</span>
        </div>
        <h1 style={styles.appName}>MSA Spares</h1>
        <p style={styles.tagline}>Quality parts for your drive</p>
      </div>

      {/* White Card Section */}
      <div style={styles.bottomSection}>
        <div style={styles.formCard}>
          <h2 style={styles.welcomeText}>
            {isSignUp ? "Create Account" : "Welcome Back"}
          </h2>

          <form onSubmit={handleAuth} style={styles.form}>
            <div style={styles.inputWrapper}>
              <Mail size={20} color="#64748b" style={styles.icon} />
              <input
                type="text"
                placeholder="Email or Username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.inputWrapper}>
              <Lock size={20} color="#64748b" style={styles.icon} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            <button disabled={loading} style={styles.mainBtn}>
              {loading ? (
                <Loader2 className="spin" size={20} />
              ) : isSignUp ? (
                "Sign Up"
              ) : (
                "Log In"
              )}
              {!loading && <ArrowRight size={20} />}
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerText}>OR</span>
          </div>

          <button onClick={handleGoogleLogin} style={styles.googleBtn}>
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              style={{ width: 20 }}
              alt="G"
            />
            <span>Continue with Google</span>
          </button>

          <p style={styles.toggleText}>
            {isSignUp ? "Already a member?" : "New to MSA?"}
            <span onClick={() => setIsSignUp(!isSignUp)} style={styles.link}>
              {isSignUp ? " Log In" : " Create Account"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#ef4444", // Brand Red
    fontFamily: '"Inter", sans-serif',
  },
  topSection: {
    flex: 0.4, // Takes top 40%
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "white",
  },
  brandBubble: {
    background: "rgba(255,255,255,0.2)",
    width: 60,
    height: 60,
    borderRadius: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
    backdropFilter: "blur(5px)",
  },
  appName: { fontSize: "32px", fontWeight: "800", margin: 0 },
  tagline: { fontSize: "14px", opacity: 0.9, marginTop: 5 },

  bottomSection: {
    flex: 0.6, // Takes bottom 60%
    background: "#f8fafc",
    borderTopLeftRadius: "30px",
    borderTopRightRadius: "30px",
    padding: "30px",
    display: "flex",
    justifyContent: "center",
  },
  formCard: {
    width: "100%",
    maxWidth: "400px",
  },
  welcomeText: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: "20px",
  },

  googleBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    background: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    fontWeight: "600",
    color: "#475569",
    cursor: "pointer",
    fontSize: "15px",
  },
  divider: {
    margin: "25px 0",
    textAlign: "center",
    borderBottom: "1px solid #e2e8f0",
    lineHeight: "0.1em",
  },
  dividerText: {
    background: "#f8fafc",
    padding: "0 10px",
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: "600",
  },

  form: { display: "flex", flexDirection: "column", gap: "15px" },
  inputWrapper: { position: "relative", display: "flex", alignItems: "center" },
  icon: { position: "absolute", left: "16px", zIndex: 1 },
  input: {
    width: "100%",
    padding: "16px 16px 16px 48px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    background: "white",
    fontSize: "16px",
    outline: "none",
    color: "#334155",
    fontWeight: "500",
    transition: "border 0.2s",
  },
  mainBtn: {
    padding: "16px",
    borderRadius: "12px",
    border: "none",
    background: "#ef4444",
    color: "white",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    marginTop: "10px",
    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
  },
  toggleText: {
    textAlign: "center",
    marginTop: "25px",
    color: "#64748b",
    fontSize: "14px",
  },
  link: {
    color: "#ef4444",
    fontWeight: "700",
    cursor: "pointer",
    marginLeft: "5px",
  },
};
