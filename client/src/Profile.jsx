
import { useState } from "react";
import { User, Mail, Lock, ArrowLeft, Save } from "lucide-react";

function Profile({ onBack }) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [name, setName] = useState(user.name || "");
  const [email, setEmail] = useState(user.email || "");
  const [message, setMessage] = useState("");

  const handleSave = () => {
    const updatedUser = { ...user, name, email };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setMessage("Profile updated successfully!");
  };

  return (
    <div style={{ padding: "30px", maxWidth: "700px", margin: "auto" }}>
      <button onClick={onBack}>
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <h1>Profile & Settings</h1>
      <p>Manage your personal account information.</p>

      <div style={{
        background: "#fff",
        padding: "25px",
        borderRadius: "12px",
        marginTop: "25px"
      }}>
        <h2>Personal Information</h2>

        <label><User size={16} /> Full Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ display: "block", width: "100%", padding: "12px", margin: "10px 0 20px" }}
        />

        <label><Mail size={16} /> Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ display: "block", width: "100%", padding: "12px", margin: "10px 0 20px" }}
        />

        <button onClick={handleSave}>
          <Save size={17} /> Save Changes
        </button>

        {message && <p style={{ color: "green" }}>{message}</p>}
      </div>

      <div style={{
        background: "#fff",
        padding: "25px",
        borderRadius: "12px",
        marginTop: "20px"
      }}>
        <h2>Account Security</h2>
        <p><Lock size={16} /> Password security</p>
        <p>Keep your account password private and secure.</p>
      </div>
    </div>
  );
}

export default Profile;
