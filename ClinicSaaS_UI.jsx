
import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

// ─── DESIGN SYSTEM ───────────────────────────────────────────────────────────
const DS = {
  colors: {
    bg: "#060d1a",
    surface: "#0d1b2e",
    surfaceHigh: "#112236",
    border: "#1a3050",
    borderBright: "#1e3f66",
    cyan: "#00d4e8",
    cyanDim: "#0099a8",
    green: "#00e8a2",
    yellow: "#f5c842",
    red: "#ff4d6d",
    orange: "#ff8c42",
    purple: "#9b6dff",
    text: "#e8f4ff",
    textMuted: "#5a7a9a",
    textDim: "#3a5570",
    emergency: "#ff1744",
  }
};

const SEVERITY_COLOR = {
  LOW: DS.colors.green,
  MEDIUM: DS.colors.yellow,
  HIGH: DS.colors.orange,
  EMERGENCY: DS.colors.red,
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_USERS = {
  admin: { name: "Dr. Reyes, Maria", role: "ADMIN", avatar: "MR", dept: "Administration" },
  nurse: { name: "Nurse Santos, Ana", role: "NURSE", avatar: "AS", dept: "Clinical Services" },
  employee: { name: "Cruz, Juan P.", role: "EMPLOYEE", avatar: "JC", dept: "Engineering" },
};

const MOCK_MEDICINES = [
  { id: 1, name: "Paracetamol 500mg", stock: 240, threshold: 50, expiry: "2026-08", category: "Analgesic", supplier: "PharmaCorp", status: "OK" },
  { id: 2, name: "Amoxicillin 250mg", stock: 12, threshold: 30, expiry: "2025-12", category: "Antibiotic", supplier: "MedSupply PH", status: "LOW" },
  { id: 3, name: "Ibuprofen 400mg", stock: 89, threshold: 40, expiry: "2026-05", category: "NSAID", supplier: "PharmaCorp", status: "OK" },
  { id: 4, name: "Cetirizine 10mg", stock: 5, threshold: 20, expiry: "2025-10", category: "Antihistamine", supplier: "AllergyMeds", status: "CRITICAL" },
  { id: 5, name: "Omeprazole 20mg", stock: 130, threshold: 30, expiry: "2026-11", category: "Antacid", supplier: "GastroPharm", status: "OK" },
  { id: 6, name: "Metformin 500mg", stock: 55, threshold: 25, expiry: "2027-01", category: "Antidiabetic", supplier: "DiabetesCare", status: "OK" },
  { id: 7, name: "Salbutamol Inhaler", stock: 8, threshold: 15, expiry: "2025-11", category: "Bronchodilator", supplier: "RespiPharm", status: "LOW" },
  { id: 8, name: "Vitamin C 500mg", stock: 500, threshold: 100, expiry: "2027-03", category: "Supplement", supplier: "VitaCo", status: "OK" },
];

const TRIAGE_HISTORY = [
  { id: "T-001", employee: "Cruz, Juan", symptoms: "Headache, fever, fatigue", severity: "MEDIUM", condition: "Viral Infection", time: "09:12", action: "Nurse Review" },
  { id: "T-002", employee: "Dela Cruz, Rosa", symptoms: "Chest pain, shortness of breath", severity: "EMERGENCY", condition: "Cardiac Event", time: "10:45", action: "Emergency Transfer" },
  { id: "T-003", employee: "Santos, Pedro", symptoms: "Mild cough, runny nose", severity: "LOW", condition: "Common Cold", time: "11:20", action: "Rest + OTC Meds" },
  { id: "T-004", employee: "Reyes, Leni", symptoms: "Severe abdominal pain, nausea", severity: "HIGH", condition: "Acute Gastritis", time: "13:05", action: "Nurse + Hospital Eval" },
  { id: "T-005", employee: "Bautista, Mark", symptoms: "Mild headache", severity: "LOW", condition: "Tension Headache", time: "14:30", action: "Rest" },
];

const ACTIVITY_DATA = [
  { day: "Mon", consultations: 12, triages: 8, stockOuts: 15 },
  { day: "Tue", consultations: 18, triages: 11, stockOuts: 22 },
  { day: "Wed", consultations: 9, triages: 6, stockOuts: 10 },
  { day: "Thu", consultations: 22, triages: 14, stockOuts: 30 },
  { day: "Fri", consultations: 31, triages: 19, stockOuts: 45 },
  { day: "Sat", consultations: 7, triages: 4, stockOuts: 8 },
  { day: "Sun", consultations: 3, triages: 2, stockOuts: 4 },
];

const SEVERITY_DATA = [
  { name: "LOW", value: 42, color: DS.colors.green },
  { name: "MEDIUM", value: 28, color: DS.colors.yellow },
  { name: "HIGH", value: 18, color: DS.colors.orange },
  { name: "EMERGENCY", value: 12, color: DS.colors.red },
];

const RISK_EMPLOYEES = [
  { name: "Dela Cruz, Rosa", score: 92, level: "CRITICAL", dept: "Finance", visits: 18 },
  { name: "Torres, Miguel", score: 74, level: "HIGH", dept: "Operations", visits: 12 },
  { name: "Reyes, Leni", score: 61, level: "HIGH", dept: "HR", visits: 9 },
  { name: "Mendoza, Clara", score: 45, level: "MEDIUM", dept: "IT", visits: 6 },
  { name: "Santos, Pedro", score: 28, level: "LOW", dept: "Marketing", visits: 3 },
];

// ─── TRIAGE ENGINE ───────────────────────────────────────────────────────────
const SYMPTOM_RULES = [
  { keywords: ["chest pain", "chest tightness", "heart", "cardiac", "shortness of breath", "can't breathe"], severity: "EMERGENCY", conditions: ["Cardiac Event", "Pulmonary Embolism", "Severe Asthma"], action: "EMERGENCY - Call ambulance immediately", medicines: ["Aspirin (if cardiac)", "Nitroglycerin"] },
  { keywords: ["unconscious", "fainted", "seizure", "stroke", "paralysis", "severe bleeding"], severity: "EMERGENCY", conditions: ["Neurological Emergency", "Cardiovascular Collapse", "Severe Hemorrhage"], action: "EMERGENCY - Immediate hospital transfer", medicines: ["Emergency kit"] },
  { keywords: ["high fever", "fever 39", "fever 40", "vomiting blood", "severe pain"], severity: "HIGH", conditions: ["Severe Infection", "Internal Bleeding", "Acute Abdomen"], action: "Nurse evaluation + Hospital assessment", medicines: ["Antipyretics", "IV Fluids"] },
  { keywords: ["fever", "body pain", "fatigue", "chills", "muscle ache"], severity: "MEDIUM", conditions: ["Viral Infection", "Influenza", "Dengue (monitor)"], action: "Nurse consultation + rest", medicines: ["Paracetamol", "ORS", "Vitamin C"] },
  { keywords: ["headache", "migraine", "dizziness", "nausea"], severity: "MEDIUM", conditions: ["Tension Headache", "Migraine", "Hypertension"], action: "Nurse review + medication", medicines: ["Paracetamol", "Ibuprofen"] },
  { keywords: ["cough", "cold", "runny nose", "sneezing", "sore throat"], severity: "LOW", conditions: ["Common Cold", "Rhinitis", "Upper Respiratory Tract Infection"], action: "Rest + OTC medication", medicines: ["Vitamin C", "Cetirizine", "Lozenges"] },
  { keywords: ["stomach", "diarrhea", "abdominal", "bloating", "indigestion"], severity: "MEDIUM", conditions: ["Gastroenteritis", "IBS", "Acid Reflux"], action: "Nurse review", medicines: ["Omeprazole", "ORS", "Loperamide"] },
  { keywords: ["rash", "itching", "allergy", "hives"], severity: "LOW", conditions: ["Allergic Reaction", "Contact Dermatitis", "Urticaria"], action: "Nurse assessment + antihistamine", medicines: ["Cetirizine", "Hydrocortisone cream"] },
];

function runTriage(symptomsText) {
  const lower = symptomsText.toLowerCase();
  for (const rule of SYMPTOM_RULES) {
    if (rule.keywords.some(k => lower.includes(k))) {
      return {
        severity: rule.severity,
        conditions: rule.conditions,
        action: rule.action,
        medicines: rule.medicines,
        confidence: Math.floor(Math.random() * 15) + 75,
      };
    }
  }
  return {
    severity: "LOW",
    conditions: ["General Malaise", "Fatigue", "Stress-related"],
    action: "Rest and monitor symptoms",
    medicines: ["Vitamin C", "Rest"],
    confidence: 60,
  };
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: t.type === "success" ? "#00291a" : t.type === "error" ? "#290010" : "#0a1f35",
          border: `1px solid ${t.type === "success" ? DS.colors.green : t.type === "error" ? DS.colors.red : DS.colors.cyan}`,
          color: DS.colors.text, padding: "10px 16px", borderRadius: 8, fontSize: 13,
          display: "flex", alignItems: "center", gap: 10, minWidth: 260,
          boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          animation: "slideIn 0.3s ease"
        }}>
          <span>{t.type === "success" ? "✓" : t.type === "error" ? "✕" : "ℹ"}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

function Badge({ children, color }) {
  return (
    <span style={{
      background: color + "22", color, border: `1px solid ${color}44`,
      padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700,
      letterSpacing: "0.05em", fontFamily: "monospace"
    }}>{children}</span>
  );
}

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div style={{
      background: DS.colors.surface, border: `1px solid ${DS.colors.border}`,
      borderRadius: 12, padding: "20px 24px",
      borderLeft: `3px solid ${color || DS.colors.cyan}`,
      flex: 1, minWidth: 160,
    }}>
      <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: color || DS.colors.cyan, fontFamily: "monospace" }}>{value}</div>
      <div style={{ fontSize: 12, color: DS.colors.textMuted, marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: DS.colors.textDim, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
      <div>
        <h2 style={{ color: DS.colors.text, fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h2>
        {subtitle && <p style={{ color: DS.colors.textMuted, fontSize: 12, margin: "4px 0 0" }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  const roles = [
    { key: "admin", label: "Administrator", icon: "👑", desc: "Full system access & analytics", color: DS.colors.purple },
    { key: "nurse", label: "Nurse / Clinician", icon: "🧑‍⚕️", desc: "Patient management & inventory", color: DS.colors.cyan },
    { key: "employee", label: "Employee", icon: "👤", desc: "Submit symptoms & view records", color: DS.colors.green },
  ];

  const handleLogin = () => {
    if (!selected) return;
    setLoading(true);
    setTimeout(() => onLogin(selected), 1200);
  };

  return (
    <div style={{
      minHeight: "100vh", background: DS.colors.bg,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    }}>
      {/* Background grid */}
      <div style={{
        position: "fixed", inset: 0, opacity: 0.03,
        backgroundImage: "linear-gradient(#00d4e8 1px, transparent 1px), linear-gradient(90deg, #00d4e8 1px, transparent 1px)",
        backgroundSize: "40px 40px", pointerEvents: "none"
      }} />

      <div style={{ width: "100%", maxWidth: 440, padding: 24 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: "linear-gradient(135deg, #00d4e8 0%, #0099a8 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, margin: "0 auto 16px", boxShadow: "0 0 30px #00d4e840"
          }}>🏥</div>
          <h1 style={{ color: DS.colors.text, fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
            ClinicOS
          </h1>
          <p style={{ color: DS.colors.textMuted, fontSize: 12, margin: "6px 0 0", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Enterprise Health Platform
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: DS.colors.surface, border: `1px solid ${DS.colors.border}`,
          borderRadius: 16, padding: 28, boxShadow: "0 20px 60px rgba(0,0,0,0.5)"
        }}>
          <p style={{ color: DS.colors.textMuted, fontSize: 13, margin: "0 0 16px", textAlign: "center" }}>
            Select your role to continue
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
            {roles.map(r => (
              <div key={r.key} onClick={() => setSelected(r.key)} style={{
                padding: "14px 16px", borderRadius: 10, cursor: "pointer",
                border: `2px solid ${selected === r.key ? r.color : DS.colors.border}`,
                background: selected === r.key ? r.color + "15" : "transparent",
                display: "flex", alignItems: "center", gap: 14,
                transition: "all 0.15s ease",
              }}>
                <span style={{ fontSize: 22 }}>{r.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ color: DS.colors.text, fontWeight: 600, fontSize: 14 }}>{r.label}</div>
                  <div style={{ color: DS.colors.textMuted, fontSize: 11, marginTop: 2 }}>{r.desc}</div>
                </div>
                {selected === r.key && <span style={{ color: r.color, fontSize: 16 }}>●</span>}
              </div>
            ))}
          </div>

          <button onClick={handleLogin} disabled={!selected || loading} style={{
            width: "100%", padding: "13px 0", borderRadius: 10, border: "none", cursor: selected ? "pointer" : "not-allowed",
            background: selected ? `linear-gradient(135deg, ${DS.colors.cyan} 0%, ${DS.colors.cyanDim} 100%)` : DS.colors.border,
            color: selected ? DS.colors.bg : DS.colors.textMuted,
            fontWeight: 700, fontSize: 14, letterSpacing: "0.05em",
            transition: "all 0.2s ease",
            boxShadow: selected ? "0 0 20px #00d4e830" : "none",
          }}>
            {loading ? "AUTHENTICATING..." : "ENTER SYSTEM →"}
          </button>

          <p style={{ color: DS.colors.textDim, fontSize: 11, textAlign: "center", margin: "14px 0 0" }}>
            Demo Mode — No credentials required
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ user, activeView, setView, onLogout, collapsed, setCollapsed }) {
  const adminNav = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "inventory", icon: "💊", label: "Inventory" },
    { id: "triage", icon: "🧠", label: "AI Triage" },
    { id: "nurse", icon: "🧑‍⚕️", label: "Nurse Panel" },
    { id: "risk", icon: "🧬", label: "Risk Scores" },
    { id: "orders", icon: "📦", label: "Orders" },
    { id: "audit", icon: "📋", label: "Audit Logs" },
    { id: "settings", icon: "⚙️", label: "Settings" },
  ];
  const nurseNav = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "nurse", icon: "🧑‍⚕️", label: "Patient Queue" },
    { id: "inventory", icon: "💊", label: "Inventory" },
    { id: "triage", icon: "🧠", label: "Triage Cases" },
  ];
  const employeeNav = [
    { id: "employee", icon: "👤", label: "My Health" },
    { id: "triage", icon: "🧠", label: "Submit Symptoms" },
    { id: "records", icon: "📋", label: "My Records" },
  ];
  const nav = user.role === "ADMIN" ? adminNav : user.role === "NURSE" ? nurseNav : employeeNav;
  const roleColor = user.role === "ADMIN" ? DS.colors.purple : user.role === "NURSE" ? DS.colors.cyan : DS.colors.green;

  return (
    <div style={{
      width: collapsed ? 64 : 220, minHeight: "100vh", background: DS.colors.surface,
      borderRight: `1px solid ${DS.colors.border}`, display: "flex", flexDirection: "column",
      transition: "width 0.2s ease", flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{
        padding: collapsed ? "18px 0" : "18px 20px", borderBottom: `1px solid ${DS.colors.border}`,
        display: "flex", alignItems: "center", gap: 12, justifyContent: collapsed ? "center" : "flex-start"
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
          background: `linear-gradient(135deg, ${DS.colors.cyan} 0%, ${DS.colors.cyanDim} 100%)`,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
        }}>🏥</div>
        {!collapsed && <span style={{ color: DS.colors.text, fontWeight: 800, fontSize: 15 }}>ClinicOS</span>}
      </div>

      {/* User */}
      {!collapsed && (
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${DS.colors.border}` }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: roleColor + "22", border: `1px solid ${roleColor}44`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: roleColor, fontWeight: 700, fontSize: 12, marginBottom: 8
          }}>{user.avatar}</div>
          <div style={{ color: DS.colors.text, fontSize: 12, fontWeight: 600 }}>{user.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
            <Badge color={roleColor}>{user.role}</Badge>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {nav.map(item => (
          <div key={item.id} onClick={() => setView(item.id)} style={{
            padding: collapsed ? "12px 0" : "10px 20px",
            display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
            justifyContent: collapsed ? "center" : "flex-start",
            background: activeView === item.id ? DS.colors.surfaceHigh : "transparent",
            borderLeft: activeView === item.id ? `3px solid ${roleColor}` : "3px solid transparent",
            color: activeView === item.id ? roleColor : DS.colors.textMuted,
            fontSize: 13, fontWeight: activeView === item.id ? 600 : 400,
            transition: "all 0.1s ease",
          }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
            {!collapsed && item.label}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: "12px 0", borderTop: `1px solid ${DS.colors.border}` }}>
        <div onClick={() => setCollapsed(!collapsed)} style={{
          padding: collapsed ? "10px 0" : "10px 20px", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 12, justifyContent: collapsed ? "center" : "flex-start",
          color: DS.colors.textMuted, fontSize: 13,
        }}>
          <span>{collapsed ? "→" : "←"}</span>
          {!collapsed && "Collapse"}
        </div>
        <div onClick={onLogout} style={{
          padding: collapsed ? "10px 0" : "10px 20px", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 12, justifyContent: collapsed ? "center" : "flex-start",
          color: DS.colors.textMuted, fontSize: 13,
        }}>
          <span>🚪</span>
          {!collapsed && "Logout"}
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD VIEW ───────────────────────────────────────────────────────────
function DashboardView({ user, addToast }) {
  const [tick, setTick] = useState(0);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
      setLastRefresh(new Date());
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const emergencyCount = TRIAGE_HISTORY.filter(t => t.severity === "EMERGENCY").length;
  const lowStockCount = MOCK_MEDICINES.filter(m => m.status === "LOW" || m.status === "CRITICAL").length;

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader
        title={`Good ${new Date().getHours() < 12 ? "Morning" : "Afternoon"}, ${user.name.split(",")[0]}`}
        subtitle={`Last sync: ${lastRefresh.toLocaleTimeString()} · Auto-refresh every 10s`}
        action={emergencyCount > 0 && (
          <div style={{
            background: DS.colors.red + "22", border: `1px solid ${DS.colors.red}44`,
            color: DS.colors.red, padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700,
            animation: "pulse 2s infinite"
          }}>
            🚨 {emergencyCount} EMERGENCY CASE{emergencyCount > 1 ? "S" : ""}
          </div>
        )}
      />

      {/* Stats Row */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <StatCard label="Total Medicines" value="8" sub="in system" color={DS.colors.cyan} icon="💊" />
        <StatCard label="Active Patients" value="24" sub="today" color={DS.colors.green} icon="🧑‍⚕️" />
        <StatCard label="Triage Cases" value={TRIAGE_HISTORY.length} sub="this week" color={DS.colors.purple} icon="🧠" />
        <StatCard label="Low Stock Alerts" value={lowStockCount} sub="medicines" color={DS.colors.yellow} icon="⚠️" />
        <StatCard label="Emergencies" value={emergencyCount} sub="today" color={DS.colors.red} icon="🚨" />
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Activity Trend */}
        <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 20 }}>
          <h3 style={{ color: DS.colors.text, fontSize: 14, fontWeight: 600, margin: "0 0 16px" }}>Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={ACTIVITY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke={DS.colors.border} />
              <XAxis dataKey="day" stroke={DS.colors.textMuted} tick={{ fontSize: 11 }} />
              <YAxis stroke={DS.colors.textMuted} tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`, borderRadius: 8 }} labelStyle={{ color: DS.colors.text }} />
              <Line type="monotone" dataKey="consultations" stroke={DS.colors.cyan} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="triages" stroke={DS.colors.purple} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="stockOuts" stroke={DS.colors.yellow} strokeWidth={2} dot={false} />
              <Legend wrapperStyle={{ fontSize: 11, color: DS.colors.textMuted }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Severity Pie */}
        <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 20 }}>
          <h3 style={{ color: DS.colors.text, fontSize: 14, fontWeight: 600, margin: "0 0 16px" }}>Triage Severity Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={SEVERITY_DATA} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}`}
                labelLine={{ stroke: DS.colors.textMuted }} fontSize={10}>
                {SEVERITY_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Inventory Bar */}
      <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 20, marginBottom: 24 }}>
        <h3 style={{ color: DS.colors.text, fontSize: 14, fontWeight: 600, margin: "0 0 16px" }}>Inventory Stock Levels</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={MOCK_MEDICINES.map(m => ({ name: m.name.split(" ")[0], stock: m.stock, threshold: m.threshold }))}>
            <CartesianGrid strokeDasharray="3 3" stroke={DS.colors.border} />
            <XAxis dataKey="name" stroke={DS.colors.textMuted} tick={{ fontSize: 10 }} />
            <YAxis stroke={DS.colors.textMuted} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`, borderRadius: 8 }} />
            <Bar dataKey="stock" fill={DS.colors.cyan} radius={[4, 4, 0, 0]} />
            <Bar dataKey="threshold" fill={DS.colors.red + "66"} radius={[4, 4, 0, 0]} />
            <Legend wrapperStyle={{ fontSize: 11, color: DS.colors.textMuted }} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Triage */}
      <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 20 }}>
        <h3 style={{ color: DS.colors.text, fontSize: 14, fontWeight: 600, margin: "0 0 16px" }}>Recent Triage Cases</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {TRIAGE_HISTORY.map(t => (
            <div key={t.id} style={{
              display: "flex", alignItems: "center", gap: 16, padding: "10px 14px",
              background: t.severity === "EMERGENCY" ? DS.colors.red + "12" : DS.colors.surfaceHigh,
              borderRadius: 8, border: `1px solid ${t.severity === "EMERGENCY" ? DS.colors.red + "44" : DS.colors.border}`
            }}>
              <span style={{ color: DS.colors.textMuted, fontSize: 11, fontFamily: "monospace", minWidth: 45 }}>{t.time}</span>
              <Badge color={SEVERITY_COLOR[t.severity]}>{t.severity}</Badge>
              <span style={{ color: DS.colors.text, fontSize: 12, fontWeight: 600, minWidth: 120 }}>{t.employee}</span>
              <span style={{ color: DS.colors.textMuted, fontSize: 12, flex: 1 }}>{t.condition}</span>
              <span style={{ color: DS.colors.cyan, fontSize: 11 }}>{t.action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── INVENTORY VIEW ───────────────────────────────────────────────────────────
function InventoryView({ addToast }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [showStockIn, setShowStockIn] = useState(false);
  const [stockForm, setStockForm] = useState({ medicine: "", qty: "", type: "IN" });

  const filtered = MOCK_MEDICINES.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.category.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "ALL" || m.status === filter;
    return matchSearch && matchFilter;
  });

  const statusColor = { OK: DS.colors.green, LOW: DS.colors.yellow, CRITICAL: DS.colors.red };

  const handleStockSubmit = () => {
    if (!stockForm.medicine || !stockForm.qty) return;
    addToast(`Stock ${stockForm.type} recorded: ${stockForm.qty} units`, "success");
    setShowStockIn(false);
    setStockForm({ medicine: "", qty: "", type: "IN" });
  };

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader
        title="Medicine Inventory"
        subtitle={`${MOCK_MEDICINES.length} medicines tracked · ${MOCK_MEDICINES.filter(m => m.status !== "OK").length} alerts active`}
        action={
          <button onClick={() => setShowStockIn(true)} style={{
            background: DS.colors.cyan, color: DS.colors.bg, border: "none",
            padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 13
          }}>+ Stock In/Out</button>
        }
      />

      {/* Alert Banner */}
      {MOCK_MEDICINES.some(m => m.status === "CRITICAL") && (
        <div style={{
          background: DS.colors.red + "15", border: `1px solid ${DS.colors.red}44`,
          borderRadius: 10, padding: "12px 16px", marginBottom: 20,
          display: "flex", alignItems: "center", gap: 12, color: DS.colors.red, fontSize: 13
        }}>
          🚨 <strong>CRITICAL:</strong> Cetirizine 10mg has only 5 units remaining — below reorder threshold. Auto-purchase request generated.
        </div>
      )}

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center" }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search medicines..."
          style={{
            flex: 1, background: DS.colors.surface, border: `1px solid ${DS.colors.border}`,
            borderRadius: 8, padding: "8px 14px", color: DS.colors.text, fontSize: 13,
            outline: "none"
          }}
        />
        {["ALL", "OK", "LOW", "CRITICAL"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? DS.colors.cyan : DS.colors.surface,
            color: filter === f ? DS.colors.bg : DS.colors.textMuted,
            border: `1px solid ${filter === f ? DS.colors.cyan : DS.colors.border}`,
            padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600
          }}>{f}</button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr 1fr", gap: 0, borderBottom: `1px solid ${DS.colors.border}`, padding: "10px 16px" }}>
          {["Medicine", "Category", "Stock", "Threshold", "Expiry", "Supplier", "Status"].map(h => (
            <div key={h} style={{ color: DS.colors.textMuted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</div>
          ))}
        </div>
        {filtered.map((med, i) => (
          <div key={med.id} style={{
            display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr 1fr",
            padding: "12px 16px", borderBottom: i < filtered.length - 1 ? `1px solid ${DS.colors.border}` : "none",
            background: med.status === "CRITICAL" ? DS.colors.red + "08" : "transparent",
            alignItems: "center"
          }}>
            <div style={{ color: DS.colors.text, fontSize: 13, fontWeight: 500 }}>{med.name}</div>
            <div style={{ color: DS.colors.textMuted, fontSize: 12 }}>{med.category}</div>
            <div style={{
              color: med.stock <= med.threshold ? DS.colors.red : DS.colors.green,
              fontFamily: "monospace", fontSize: 13, fontWeight: 700
            }}>{med.stock}</div>
            <div style={{ color: DS.colors.textMuted, fontSize: 12, fontFamily: "monospace" }}>{med.threshold}</div>
            <div style={{ color: DS.colors.textMuted, fontSize: 12 }}>{med.expiry}</div>
            <div style={{ color: DS.colors.textMuted, fontSize: 11 }}>{med.supplier}</div>
            <Badge color={statusColor[med.status]}>{med.status}</Badge>
          </div>
        ))}
      </div>

      {/* Stock Modal */}
      {showStockIn && (
        <div style={{
          position: "fixed", inset: 0, background: "#000000aa", zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <div style={{
            background: DS.colors.surface, border: `1px solid ${DS.colors.border}`,
            borderRadius: 16, padding: 28, width: 380, boxShadow: "0 20px 60px rgba(0,0,0,0.7)"
          }}>
            <h3 style={{ color: DS.colors.text, margin: "0 0 20px" }}>Record Stock Movement</h3>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {["IN", "OUT"].map(t => (
                <button key={t} onClick={() => setStockForm(f => ({ ...f, type: t }))} style={{
                  flex: 1, padding: "8px 0", borderRadius: 8, border: `1px solid ${stockForm.type === t ? DS.colors.cyan : DS.colors.border}`,
                  background: stockForm.type === t ? DS.colors.cyan + "20" : "transparent",
                  color: stockForm.type === t ? DS.colors.cyan : DS.colors.textMuted,
                  cursor: "pointer", fontWeight: 700, fontSize: 13
                }}>STOCK {t}</button>
              ))}
            </div>
            {[
              { label: "Medicine", key: "medicine", type: "select" },
              { label: "Quantity", key: "qty", type: "number" },
            ].map(field => (
              <div key={field.key} style={{ marginBottom: 14 }}>
                <label style={{ color: DS.colors.textMuted, fontSize: 11, display: "block", marginBottom: 6 }}>{field.label}</label>
                {field.type === "select" ? (
                  <select value={stockForm[field.key]} onChange={e => setStockForm(f => ({ ...f, [field.key]: e.target.value }))} style={{
                    width: "100%", background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`,
                    borderRadius: 8, padding: "8px 12px", color: DS.colors.text, fontSize: 13
                  }}>
                    <option value="">Select medicine...</option>
                    {MOCK_MEDICINES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                ) : (
                  <input type={field.type} value={stockForm[field.key]} onChange={e => setStockForm(f => ({ ...f, [field.key]: e.target.value }))} style={{
                    width: "100%", background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`,
                    borderRadius: 8, padding: "8px 12px", color: DS.colors.text, fontSize: 13, boxSizing: "border-box"
                  }} />
                )}
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button onClick={() => setShowStockIn(false)} style={{
                flex: 1, padding: "10px 0", borderRadius: 8, border: `1px solid ${DS.colors.border}`,
                background: "transparent", color: DS.colors.textMuted, cursor: "pointer"
              }}>Cancel</button>
              <button onClick={handleStockSubmit} style={{
                flex: 1, padding: "10px 0", borderRadius: 8, border: "none",
                background: DS.colors.cyan, color: DS.colors.bg, cursor: "pointer", fontWeight: 700
              }}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TRIAGE VIEW ──────────────────────────────────────────────────────────────
function TriageView({ user, addToast }) {
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history] = useState(TRIAGE_HISTORY);

  const handleAnalyze = () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    setTimeout(() => {
      const r = runTriage(symptoms);
      setResult(r);
      setLoading(false);
      if (r.severity === "EMERGENCY") {
        addToast("🚨 EMERGENCY detected! Nurse has been notified via SMS.", "error");
      } else {
        addToast("Triage analysis complete", "success");
      }
    }, 1500);
  };

  const severityGradient = result ? {
    LOW: "linear-gradient(135deg, #00291a, #0d1b2e)",
    MEDIUM: "linear-gradient(135deg, #1f1900, #0d1b2e)",
    HIGH: "linear-gradient(135deg, #1f0e00, #0d1b2e)",
    EMERGENCY: "linear-gradient(135deg, #1f000a, #0d1b2e)",
  }[result.severity] : DS.colors.surface;

  const SAMPLE_SYMPTOMS = ["Fever, body aches, fatigue", "Chest pain, shortness of breath", "Mild headache, runny nose", "Severe abdominal pain"];

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader title="AI Symptom Triage Engine" subtitle="Rule-based analysis with Gemini AI integration support" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Input Panel */}
        <div>
          <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
            <h3 style={{ color: DS.colors.text, fontSize: 14, fontWeight: 600, margin: "0 0 16px" }}>
              {user.role === "EMPLOYEE" ? "Describe Your Symptoms" : "Enter Patient Symptoms"}
            </h3>
            <textarea
              value={symptoms} onChange={e => setSymptoms(e.target.value)}
              placeholder="Describe symptoms in detail... (e.g., 'headache, fever for 2 days, body aches, fatigue')"
              style={{
                width: "100%", height: 120, background: DS.colors.surfaceHigh,
                border: `1px solid ${DS.colors.border}`, borderRadius: 8,
                padding: "12px 14px", color: DS.colors.text, fontSize: 13,
                resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "inherit"
              }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "12px 0" }}>
              <span style={{ color: DS.colors.textMuted, fontSize: 11, width: "100%", marginBottom: 4 }}>Quick examples:</span>
              {SAMPLE_SYMPTOMS.map(s => (
                <button key={s} onClick={() => setSymptoms(s)} style={{
                  background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`,
                  color: DS.colors.textMuted, padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontSize: 11
                }}>{s}</button>
              ))}
            </div>
            <button onClick={handleAnalyze} disabled={loading || !symptoms.trim()} style={{
              width: "100%", padding: "12px 0", borderRadius: 8, border: "none",
              background: symptoms.trim() ? `linear-gradient(135deg, ${DS.colors.cyan}, ${DS.colors.cyanDim})` : DS.colors.border,
              color: symptoms.trim() ? DS.colors.bg : DS.colors.textMuted,
              fontWeight: 700, fontSize: 14, cursor: symptoms.trim() ? "pointer" : "not-allowed",
            }}>
              {loading ? "🧠 ANALYZING..." : "🔍 ANALYZE SYMPTOMS"}
            </button>
          </div>

          {/* Result */}
          {result && (
            <div style={{
              background: severityGradient, border: `1px solid ${SEVERITY_COLOR[result.severity]}44`,
              borderRadius: 12, padding: 24, boxShadow: `0 0 30px ${SEVERITY_COLOR[result.severity]}20`
            }}>
              {result.severity === "EMERGENCY" && (
                <div style={{ background: DS.colors.red, color: "#fff", padding: "8px 12px", borderRadius: 8, marginBottom: 16, textAlign: "center", fontWeight: 800, letterSpacing: "0.1em" }}>
                  🚨 EMERGENCY — IMMEDIATE ACTION REQUIRED 🚨
                </div>
              )}

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <Badge color={SEVERITY_COLOR[result.severity]}>{result.severity}</Badge>
                <span style={{ color: DS.colors.textMuted, fontSize: 12 }}>Confidence: {result.confidence}%</span>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ color: DS.colors.textMuted, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Top 3 Possible Conditions</div>
                {result.conditions.map((c, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span style={{ color: SEVERITY_COLOR[result.severity], fontFamily: "monospace", fontSize: 12 }}>#{i + 1}</span>
                    <span style={{ color: DS.colors.text, fontSize: 13 }}>{c}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ color: DS.colors.textMuted, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Recommended Action</div>
                <div style={{ color: SEVERITY_COLOR[result.severity], fontSize: 13, fontWeight: 600 }}>{result.action}</div>
              </div>

              <div>
                <div style={{ color: DS.colors.textMuted, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Suggested Medicines</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {result.medicines.map(m => (
                    <span key={m} style={{ background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`, color: DS.colors.text, padding: "3px 10px", borderRadius: 6, fontSize: 12 }}>{m}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* History Panel */}
        <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 24 }}>
          <h3 style={{ color: DS.colors.text, fontSize: 14, fontWeight: 600, margin: "0 0 16px" }}>
            {user.role === "EMPLOYEE" ? "My Triage History" : "All Triage Cases"}
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {history.map(t => (
              <div key={t.id} style={{
                background: DS.colors.surfaceHigh, borderRadius: 10, padding: "12px 14px",
                border: `1px solid ${t.severity === "EMERGENCY" ? DS.colors.red + "44" : DS.colors.border}`
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <Badge color={SEVERITY_COLOR[t.severity]}>{t.severity}</Badge>
                  <span style={{ color: DS.colors.textDim, fontSize: 11, fontFamily: "monospace" }}>{t.time} · {t.id}</span>
                </div>
                <div style={{ color: DS.colors.text, fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{t.condition}</div>
                <div style={{ color: DS.colors.textMuted, fontSize: 11 }}>{t.symptoms}</div>
                {user.role !== "EMPLOYEE" && (
                  <div style={{ color: DS.colors.textDim, fontSize: 11, marginTop: 4 }}>Patient: {t.employee}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── NURSE PANEL ──────────────────────────────────────────────────────────────
function NurseView({ addToast }) {
  const [queue] = useState([
    { id: "Q-001", name: "Cruz, Juan", severity: "MEDIUM", waitTime: "14 min", symptoms: "Fever, body aches", status: "WAITING" },
    { id: "Q-002", name: "Dela Cruz, Rosa", severity: "EMERGENCY", waitTime: "2 min", symptoms: "Chest pain", status: "IN_PROGRESS" },
    { id: "Q-003", name: "Bautista, Mark", severity: "LOW", waitTime: "32 min", symptoms: "Mild headache", status: "WAITING" },
    { id: "Q-004", name: "Santos, Pedro", severity: "LOW", waitTime: "45 min", symptoms: "Runny nose", status: "WAITING" },
  ]);
  const [selected, setSelected] = useState(null);
  const [issuedMed, setIssuedMed] = useState("");

  const handleIssueMed = () => {
    if (!issuedMed || !selected) return;
    const med = MOCK_MEDICINES.find(m => m.id === parseInt(issuedMed));
    addToast(`${med.name} issued to ${selected.name}. Inventory updated.`, "success");
    setIssuedMed("");
  };

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader title="Nurse Panel — Patient Queue" subtitle={`${queue.filter(q => q.status === "WAITING").length} patients waiting · ${queue.filter(q => q.severity === "EMERGENCY").length} emergencies`} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Queue */}
        <div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {queue.map(p => (
              <div key={p.id} onClick={() => setSelected(p)} style={{
                background: p.id === selected?.id ? DS.colors.surfaceHigh : DS.colors.surface,
                border: `2px solid ${p.severity === "EMERGENCY" ? DS.colors.red : p.id === selected?.id ? DS.colors.cyan : DS.colors.border}`,
                borderRadius: 12, padding: 16, cursor: "pointer", transition: "all 0.15s",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Badge color={SEVERITY_COLOR[p.severity]}>{p.severity}</Badge>
                    <Badge color={p.status === "IN_PROGRESS" ? DS.colors.cyan : DS.colors.textMuted}>{p.status.replace("_", " ")}</Badge>
                  </div>
                  <span style={{ color: DS.colors.textMuted, fontSize: 11 }}>Wait: {p.waitTime}</span>
                </div>
                <div style={{ color: DS.colors.text, fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                <div style={{ color: DS.colors.textMuted, fontSize: 12, marginTop: 4 }}>{p.symptoms}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Patient Detail */}
        <div>
          {selected ? (
            <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 24 }}>
              <h3 style={{ color: DS.colors.text, fontSize: 14, fontWeight: 700, margin: "0 0 4px" }}>{selected.name}</h3>
              <div style={{ marginBottom: 20 }}><Badge color={SEVERITY_COLOR[selected.severity]}>{selected.severity}</Badge></div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ color: DS.colors.textMuted, fontSize: 11, marginBottom: 6, textTransform: "uppercase" }}>Symptoms Reported</div>
                <div style={{ color: DS.colors.text, fontSize: 13 }}>{selected.symptoms}</div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ color: DS.colors.textMuted, fontSize: 11, marginBottom: 8, textTransform: "uppercase" }}>Issue Medicine</div>
                <select value={issuedMed} onChange={e => setIssuedMed(e.target.value)} style={{
                  width: "100%", background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`,
                  borderRadius: 8, padding: "8px 12px", color: DS.colors.text, fontSize: 13, marginBottom: 10
                }}>
                  <option value="">Select medicine...</option>
                  {MOCK_MEDICINES.filter(m => m.stock > 0).map(m => (
                    <option key={m.id} value={m.id}>{m.name} (Stock: {m.stock})</option>
                  ))}
                </select>
                <button onClick={handleIssueMed} style={{
                  width: "100%", padding: "10px 0", borderRadius: 8, border: "none",
                  background: DS.colors.green, color: DS.colors.bg, cursor: "pointer", fontWeight: 700, fontSize: 13
                }}>✓ Issue Medicine & Log</button>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => { addToast(`SMS alert sent for ${selected.name}`, "success"); }} style={{
                  flex: 1, padding: "8px 0", borderRadius: 8, border: `1px solid ${DS.colors.yellow}`,
                  background: "transparent", color: DS.colors.yellow, cursor: "pointer", fontSize: 12, fontWeight: 600
                }}>📱 SMS Alert</button>
                <button onClick={() => { addToast(`${selected.name} referred to hospital`, "error"); }} style={{
                  flex: 1, padding: "8px 0", borderRadius: 8, border: `1px solid ${DS.colors.red}`,
                  background: "transparent", color: DS.colors.red, cursor: "pointer", fontSize: 12, fontWeight: 600
                }}>🏥 Hospital Referral</button>
              </div>
            </div>
          ) : (
            <div style={{
              background: DS.colors.surface, border: `1px solid ${DS.colors.border}`,
              borderRadius: 12, padding: 40, textAlign: "center", color: DS.colors.textMuted, fontSize: 13
            }}>
              Select a patient from the queue to view details and take action
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── RISK SCORES VIEW ─────────────────────────────────────────────────────────
function RiskView() {
  const riskColor = { CRITICAL: DS.colors.red, HIGH: DS.colors.orange, MEDIUM: DS.colors.yellow, LOW: DS.colors.green };
  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader title="Employee Health Risk Scoring" subtitle="Dynamic risk scores based on visit frequency, severity history & medicine usage" />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {RISK_EMPLOYEES.map((emp, i) => (
          <div key={i} style={{
            background: DS.colors.surface, border: `1px solid ${DS.colors.border}`,
            borderRadius: 12, padding: "18px 24px",
            borderLeft: `4px solid ${riskColor[emp.level]}`
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: "50%",
                background: riskColor[emp.level] + "22", border: `1px solid ${riskColor[emp.level]}44`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: riskColor[emp.level], fontWeight: 700, fontSize: 13
              }}>{emp.name.split(",")[0][0]}{emp.name.split(",")[1]?.trim()[0]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ color: DS.colors.text, fontWeight: 600, fontSize: 14 }}>{emp.name}</div>
                <div style={{ color: DS.colors.textMuted, fontSize: 12 }}>{emp.dept}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ color: riskColor[emp.level], fontFamily: "monospace", fontSize: 24, fontWeight: 800 }}>{emp.score}</div>
                <Badge color={riskColor[emp.level]}>{emp.level}</Badge>
              </div>
              <div style={{ width: 140, marginLeft: 20 }}>
                <div style={{ height: 6, background: DS.colors.border, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: `${emp.score}%`, height: "100%", background: riskColor[emp.level], borderRadius: 3, transition: "width 0.8s ease" }} />
                </div>
                <div style={{ color: DS.colors.textDim, fontSize: 11, marginTop: 4 }}>{emp.visits} clinic visits</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── EMPLOYEE VIEW ────────────────────────────────────────────────────────────
function EmployeeView({ user }) {
  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader title="My Health Dashboard" subtitle="Personal health overview & consultation history" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
        <StatCard label="Clinic Visits" value="3" sub="this year" color={DS.colors.cyan} icon="🏥" />
        <StatCard label="Risk Score" value="28" sub="LOW risk" color={DS.colors.green} icon="🧬" />
        <StatCard label="Last Visit" value="Apr 12" sub="2025" color={DS.colors.purple} icon="📅" />
      </div>
      <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 24 }}>
        <h3 style={{ color: DS.colors.text, fontSize: 14, fontWeight: 600, margin: "0 0 16px" }}>Consultation History</h3>
        {[
          { date: "Apr 12, 2025", reason: "Common Cold", meds: "Cetirizine, Vitamin C", nurse: "Nurse Santos" },
          { date: "Feb 5, 2025", reason: "Tension Headache", meds: "Paracetamol", nurse: "Nurse Reyes" },
          { date: "Nov 18, 2024", reason: "Gastroenteritis", meds: "Omeprazole, ORS", nurse: "Nurse Santos" },
        ].map((c, i) => (
          <div key={i} style={{
            padding: "12px 0", borderBottom: i < 2 ? `1px solid ${DS.colors.border}` : "none",
            display: "flex", gap: 20, alignItems: "center"
          }}>
            <div style={{ color: DS.colors.textDim, fontSize: 12, fontFamily: "monospace", minWidth: 100 }}>{c.date}</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: DS.colors.text, fontSize: 13, fontWeight: 500 }}>{c.reason}</div>
              <div style={{ color: DS.colors.textMuted, fontSize: 11, marginTop: 2 }}>Meds: {c.meds}</div>
            </div>
            <div style={{ color: DS.colors.textDim, fontSize: 11 }}>{c.nurse}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── ORDERS VIEW ──────────────────────────────────────────────────────────────
function OrdersView({ addToast }) {
  const orders = [
    { id: "PO-2025-001", medicine: "Cetirizine 10mg", qty: 200, supplier: "AllergyMeds", status: "PENDING_APPROVAL", date: "May 4, 2025", trigger: "Auto" },
    { id: "PO-2025-002", medicine: "Amoxicillin 250mg", qty: 150, supplier: "MedSupply PH", status: "APPROVED", date: "May 3, 2025", trigger: "Auto" },
    { id: "PO-2025-003", medicine: "Salbutamol Inhaler", qty: 50, supplier: "RespiPharm", status: "PENDING_APPROVAL", date: "May 4, 2025", trigger: "Manual" },
  ];
  const statusColor = { PENDING_APPROVAL: DS.colors.yellow, APPROVED: DS.colors.green, ORDERED: DS.colors.cyan, DELIVERED: DS.colors.purple };

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader title="Purchase Orders" subtitle="Auto-generated and manual medicine orders" />
      <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "12px 20px", borderBottom: `1px solid ${DS.colors.border}`, display: "grid", gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr 1fr 1fr", gap: 0 }}>
          {["Order ID", "Medicine", "Qty", "Supplier", "Date", "Trigger", "Status"].map(h => (
            <div key={h} style={{ color: DS.colors.textMuted, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>{h}</div>
          ))}
        </div>
        {orders.map((o, i) => (
          <div key={o.id} style={{
            padding: "14px 20px", borderBottom: i < orders.length - 1 ? `1px solid ${DS.colors.border}` : "none",
            display: "grid", gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr 1fr 1fr", gap: 0, alignItems: "center"
          }}>
            <div style={{ color: DS.colors.cyan, fontSize: 12, fontFamily: "monospace" }}>{o.id}</div>
            <div style={{ color: DS.colors.text, fontSize: 13 }}>{o.medicine}</div>
            <div style={{ color: DS.colors.text, fontSize: 13, fontFamily: "monospace" }}>{o.qty}</div>
            <div style={{ color: DS.colors.textMuted, fontSize: 12 }}>{o.supplier}</div>
            <div style={{ color: DS.colors.textMuted, fontSize: 12 }}>{o.date}</div>
            <Badge color={o.trigger === "Auto" ? DS.colors.purple : DS.colors.cyan}>{o.trigger}</Badge>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Badge color={statusColor[o.status]}>{o.status.replace("_", " ")}</Badge>
              {o.status === "PENDING_APPROVAL" && (
                <button onClick={() => addToast(`Order ${o.id} approved!`, "success")} style={{
                  background: DS.colors.green, color: DS.colors.bg, border: "none",
                  padding: "3px 8px", borderRadius: 5, cursor: "pointer", fontSize: 11, fontWeight: 700
                }}>✓</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── AUDIT VIEW ───────────────────────────────────────────────────────────────
function AuditView() {
  const logs = [
    { time: "14:32:01", user: "Nurse Santos", action: "STOCK_OUT", detail: "Issued Paracetamol 500mg × 2 to Cruz, Juan (T-001)" },
    { time: "14:30:45", user: "System", action: "AUTO_ALERT", detail: "Low stock alert triggered for Cetirizine 10mg (5 remaining)" },
    { time: "13:05:12", user: "Nurse Reyes", action: "TRIAGE_CREATED", detail: "Emergency triage T-004 created for Reyes, Leni" },
    { time: "13:04:58", user: "System", action: "SMS_SENT", detail: "Emergency SMS dispatched to medical team for T-002" },
    { time: "10:45:02", user: "Employee Portal", action: "SYMPTOM_SUBMITTED", detail: "Dela Cruz, Rosa submitted EMERGENCY triage request" },
    { time: "10:44:20", user: "System", action: "AUTO_ORDER", detail: "PO-2025-001 auto-generated for Cetirizine 10mg (qty: 200)" },
    { time: "09:12:00", user: "Nurse Santos", action: "CONSULTATION", detail: "Consultation completed for Cruz, Juan — MEDIUM severity" },
    { time: "08:30:00", user: "Admin Reyes", action: "LOGIN", detail: "Administrator login from 192.168.1.105" },
  ];
  const actionColor = {
    STOCK_OUT: DS.colors.yellow, AUTO_ALERT: DS.colors.red, TRIAGE_CREATED: DS.colors.orange,
    SMS_SENT: DS.colors.purple, SYMPTOM_SUBMITTED: DS.colors.cyan, AUTO_ORDER: DS.colors.green,
    CONSULTATION: DS.colors.green, LOGIN: DS.colors.textMuted
  };

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader title="Audit Logs" subtitle="Complete system activity trail — all actions immutably recorded" />
      <div style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, overflow: "hidden" }}>
        {logs.map((l, i) => (
          <div key={i} style={{
            display: "flex", gap: 16, padding: "12px 20px", alignItems: "center",
            borderBottom: i < logs.length - 1 ? `1px solid ${DS.colors.border}` : "none"
          }}>
            <span style={{ color: DS.colors.textDim, fontFamily: "monospace", fontSize: 12, minWidth: 70 }}>{l.time}</span>
            <Badge color={actionColor[l.action] || DS.colors.textMuted}>{l.action}</Badge>
            <span style={{ color: DS.colors.textMuted, fontSize: 12, minWidth: 120 }}>{l.user}</span>
            <span style={{ color: DS.colors.text, fontSize: 12, flex: 1 }}>{l.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SETTINGS VIEW ────────────────────────────────────────────────────────────
function SettingsView({ addToast }) {
  const [geminiKey, setGeminiKey] = useState("sk-•••••••••••••••••••••••••");
  const [twilioEnabled, setTwilioEnabled] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState("10");

  return (
    <div style={{ padding: "28px 32px", overflowY: "auto", flex: 1 }}>
      <SectionHeader title="System Settings" subtitle="Configure integrations, alerts, and system behavior" />
      <div style={{ maxWidth: 560 }}>
        {[
          {
            section: "🤖 AI Integration",
            fields: [
              { label: "Gemini API Key", value: geminiKey, onChange: setGeminiKey, type: "password" },
              { label: "AI Mode", value: "Rule-Based + Gemini", type: "select", options: ["Rule-Based Only", "Gemini Pro", "OpenAI GPT-4"] },
            ]
          },
          {
            section: "📱 SMS Notifications (Twilio)",
            fields: [
              { label: "Twilio SID", value: "AC•••••••••••••••••••••", type: "password" },
              { label: "Emergency Alerts", value: twilioEnabled, type: "toggle", onChange: setTwilioEnabled },
            ]
          },
          {
            section: "📊 Dashboard",
            fields: [
              { label: "Auto-Refresh Interval (seconds)", value: refreshInterval, onChange: setRefreshInterval, type: "number" },
            ]
          },
        ].map(section => (
          <div key={section.section} style={{ background: DS.colors.surface, border: `1px solid ${DS.colors.border}`, borderRadius: 12, padding: 24, marginBottom: 16 }}>
            <h3 style={{ color: DS.colors.text, fontSize: 14, margin: "0 0 16px" }}>{section.section}</h3>
            {section.fields.map(f => (
              <div key={f.label} style={{ marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <label style={{ color: DS.colors.textMuted, fontSize: 13 }}>{f.label}</label>
                {f.type === "toggle" ? (
                  <div onClick={() => f.onChange(!f.value)} style={{
                    width: 44, height: 24, borderRadius: 12, cursor: "pointer",
                    background: f.value ? DS.colors.green : DS.colors.border, position: "relative", transition: "background 0.2s"
                  }}>
                    <div style={{
                      position: "absolute", top: 3, left: f.value ? 23 : 3,
                      width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.2s"
                    }} />
                  </div>
                ) : f.type === "select" ? (
                  <select style={{
                    background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`,
                    borderRadius: 8, padding: "6px 10px", color: DS.colors.text, fontSize: 13
                  }}>
                    {f.options?.map(o => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type={f.type || "text"} value={f.value} onChange={e => f.onChange?.(e.target.value)} style={{
                    background: DS.colors.surfaceHigh, border: `1px solid ${DS.colors.border}`,
                    borderRadius: 8, padding: "6px 10px", color: DS.colors.text, fontSize: 13, width: 200
                  }} />
                )}
              </div>
            ))}
          </div>
        ))}
        <button onClick={() => addToast("Settings saved successfully", "success")} style={{
          background: DS.colors.cyan, color: DS.colors.bg, border: "none",
          padding: "11px 24px", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 14
        }}>Save Settings</button>
      </div>
    </div>
  );
}

// ─── PLACEHOLDER VIEW ─────────────────────────────────────────────────────────
function PlaceholderView({ title }) {
  return (
    <div style={{ padding: "28px 32px", display: "flex", alignItems: "center", justifyContent: "center", flex: 1 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>📋</div>
        <div style={{ color: DS.colors.text, fontSize: 16, fontWeight: 600 }}>{title}</div>
        <div style={{ color: DS.colors.textMuted, fontSize: 13, marginTop: 8 }}>Module loaded from Google Sheets backend</div>
      </div>
    </div>
  );
}

// ─── HEADER BAR ───────────────────────────────────────────────────────────────
function TopBar({ user, view }) {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(i); }, []);

  return (
    <div style={{
      height: 52, background: DS.colors.surface, borderBottom: `1px solid ${DS.colors.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", flexShrink: 0
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: DS.colors.green, boxShadow: `0 0 8px ${DS.colors.green}` }} />
        <span style={{ color: DS.colors.textMuted, fontSize: 12 }}>System Online</span>
        <span style={{ color: DS.colors.textDim, fontSize: 12 }}>· Google Sheets Connected</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <span style={{ color: DS.colors.textMuted, fontSize: 12, fontFamily: "monospace" }}>{time.toLocaleTimeString()}</span>
        <div style={{ width: 1, height: 16, background: DS.colors.border }} />
        <span style={{ color: DS.colors.textDim, fontSize: 11 }}>v2.4.1 · PWA Ready</span>
      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const handleLogin = (roleKey) => {
    const u = MOCK_USERS[roleKey];
    setUser(u);
    setView(roleKey === "employee" ? "employee" : "dashboard");
    addToast(`Welcome back, ${u.name.split(",")[0]}`, "success");
  };

  const handleLogout = () => {
    setUser(null);
    setView("dashboard");
    setToasts([]);
  };

  if (!user) return (
    <>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        select option { background: #0d1b2e; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
        @keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>
      <LoginScreen onLogin={handleLogin} />
      <Toast toasts={toasts} />
    </>
  );

  const VIEW_MAP = {
    dashboard: <DashboardView user={user} addToast={addToast} />,
    inventory: <InventoryView addToast={addToast} />,
    triage: <TriageView user={user} addToast={addToast} />,
    nurse: <NurseView addToast={addToast} />,
    risk: <RiskView />,
    orders: <OrdersView addToast={addToast} />,
    audit: <AuditView />,
    settings: <SettingsView addToast={addToast} />,
    employee: <EmployeeView user={user} />,
    records: <PlaceholderView title="Medical Records" />,
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; background: ${DS.colors.bg}; font-family: 'Trebuchet MS', 'Segoe UI', sans-serif; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: ${DS.colors.bg}; }
        ::-webkit-scrollbar-thumb { background: ${DS.colors.border}; border-radius: 2px; }
        select { outline: none; } input { outline: none; } textarea { outline: none; }
        select option { background: #0d1b2e; color: #e8f4ff; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
        @keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>
      <Toast toasts={toasts} />
      <div style={{ display: "flex", height: "100vh", background: DS.colors.bg, overflow: "hidden" }}>
        <Sidebar user={user} activeView={view} setView={setView} onLogout={handleLogout} collapsed={collapsed} setCollapsed={setCollapsed} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <TopBar user={user} view={view} />
          <div style={{ flex: 1, overflowY: "auto" }}>
            {VIEW_MAP[view] || <PlaceholderView title="Module Loading..." />}
          </div>
        </div>
      </div>
    </>
  );
}
