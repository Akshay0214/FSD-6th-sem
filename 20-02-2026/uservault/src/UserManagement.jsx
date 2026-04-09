import { useState, useReducer, useCallback, useEffect, useRef } from "react";

// ─── Initial Mock Data ────────────────────────────────────────────────────────
const SEED_USERS = [
  { id: "USR-001", name: "Arjun Mehta", contact: "+91 98200 11234", email: "arjun.mehta@axiom.io", designation: "Lead Engineer", company: "Axiom Labs", address: "12, MG Road, Bangalore 560001" },
  { id: "USR-002", name: "Priya Sharma", contact: "+91 99100 56789", email: "priya.sharma@novex.co", designation: "Product Manager", company: "Novex Corp", address: "45, Connaught Place, New Delhi 110001" },
  { id: "USR-003", name: "Rohan Verma", contact: "+91 97300 22345", email: "rohan.v@zephyr.ai", designation: "UX Designer", company: "Zephyr AI", address: "78, FC Road, Pune 411004" },
  { id: "USR-004", name: "Kavya Nair", contact: "+91 96200 33456", email: "kavya.nair@lumino.dev", designation: "Data Scientist", company: "Lumino Dev", address: "23, Anna Nagar, Chennai 600040" },
  { id: "USR-005", name: "Siddharth Joshi", contact: "+91 95100 44567", email: "sid.joshi@helixtech.com", designation: "DevOps Engineer", company: "Helix Tech", address: "56, Salt Lake, Kolkata 700091" },
];

// ─── Reducer ──────────────────────────────────────────────────────────────────
const genId = () => `USR-${String(Math.floor(Math.random() * 9000) + 1000)}`;

function userReducer(state, action) {
  switch (action.type) {
    case "ADD":
      return [...state, { ...action.payload, id: genId() }];
    case "UPDATE":
      return state.map(u => u.id === action.payload.id ? action.payload : u);
    case "DELETE":
      return state.filter(u => u.id !== action.id);
    default:
      return state;
  }
}

// ─── Empty form ───────────────────────────────────────────────────────────────
const EMPTY = { name: "", contact: "", email: "", designation: "", company: "", address: "" };

// ─── Icons (inline SVG) ───────────────────────────────────────────────────────
const Icon = {
  Add: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Edit: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Delete: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
  Search: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Close: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  User: () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Filter: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="4" y1="6" x2="16" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>,
  Warning: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
};

// ─── Validation ───────────────────────────────────────────────────────────────
function validate(form) {
  const errs = {};
  if (!form.name.trim()) errs.name = "Name is required";
  if (!form.email.trim()) errs.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email format";
  if (!form.contact.trim()) errs.contact = "Contact is required";
  if (!form.designation.trim()) errs.designation = "Designation is required";
  if (!form.company.trim()) errs.company = "Company is required";
  return errs;
}

// ─── Components ───────────────────────────────────────────────────────────────
function FormField({ label, name, value, onChange, error, placeholder }) {
  return (
    <div style={styles.fieldWrap}>
      <label style={styles.label}>{label}</label>
      <input
        style={{ ...styles.input, ...(error ? styles.inputError : {}) }}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder || label}
        autoComplete="off"
      />
      {error && <span style={styles.errorMsg}>{error}</span>}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    setTimeout(() => document.addEventListener("mousedown", handler), 0);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);
  return (
    <div style={styles.overlay}>
      <div ref={ref} style={styles.modal}>
        <div style={styles.modalHeader}>
          <span style={styles.modalTitle}>{title}</span>
          <button style={styles.iconBtn} onClick={onClose}><Icon.Close /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function UserForm({ initial = EMPTY, onSubmit, submitLabel = "Save", onCancel }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(e => { const n = { ...e }; delete n[name]; return n; });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    onSubmit(form);
  };

  const fields = [
    { label: "Full Name", name: "name", placeholder: "e.g. Arjun Mehta" },
    { label: "Contact", name: "contact", placeholder: "e.g. +91 98200 11234" },
    { label: "Email", name: "email", placeholder: "e.g. user@company.com" },
    { label: "Designation", name: "designation", placeholder: "e.g. Senior Engineer" },
    { label: "Company", name: "company", placeholder: "e.g. Axiom Labs" },
    { label: "Address", name: "address", placeholder: "Street, City, Pincode" },
  ];

  return (
    <form onSubmit={handleSubmit} style={{ ...styles.form, ...(shake ? styles.shake : {}) }} noValidate>
      <div style={styles.formGrid}>
        {fields.map(f => (
          <FormField key={f.name} {...f} value={form[f.name]} onChange={handleChange} error={errors[f.name]} />
        ))}
      </div>
      <div style={styles.formActions}>
        {onCancel && <button type="button" style={styles.btnSecondary} onClick={onCancel}>Cancel</button>}
        <button type="submit" style={styles.btnPrimary}>{submitLabel}</button>
      </div>
    </form>
  );
}

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <Modal title="Confirm Action" onClose={onCancel}>
      <div style={styles.confirmBody}>
        <div style={styles.warnIcon}><Icon.Warning /></div>
        <p style={styles.confirmMsg}>{message}</p>
        <div style={styles.confirmActions}>
          <button style={styles.btnSecondary} onClick={onCancel}>Cancel</button>
          <button style={styles.btnDanger} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </Modal>
  );
}

function Avatar({ name }) {
  const initials = name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const hue = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
  return (
    <div style={{ ...styles.avatar, background: `hsl(${hue}, 55%, 42%)` }}>
      {initials}
    </div>
  );
}

function Badge({ text }) {
  return <span style={styles.badge}>{text}</span>;
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [users, dispatch] = useReducer(userReducer, SEED_USERS);
  const [search, setSearch] = useState("");
  const [filterDesig, setFilterDesig] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // null | "add" | "edit" | "confirm"
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [idSearch, setIdSearch] = useState("");
  const [idResult, setIdResult] = useState(null);
  const PER_PAGE = 5;

  const notify = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Unique values for filter dropdowns
  const designations = [...new Set(users.map(u => u.designation))].sort();
  const companies = [...new Set(users.map(u => u.company))].sort();

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = !q || [u.name, u.email, u.contact, u.designation, u.company].some(v => v.toLowerCase().includes(q));
    const matchDesig = !filterDesig || u.designation === filterDesig;
    const matchComp = !filterCompany || u.company === filterCompany;
    return matchSearch && matchDesig && matchComp;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleAdd = (form) => {
    dispatch({ type: "ADD", payload: form });
    setModal(null);
    notify("User added successfully");
    setPage(1);
  };

  const handleEdit = (form) => {
    dispatch({ type: "UPDATE", payload: { ...editing, ...form } });
    setModal(null);
    setEditing(null);
    notify("User updated successfully");
  };

  const handleDelete = () => {
    dispatch({ type: "DELETE", id: deleteId });
    setModal(null);
    setDeleteId(null);
    notify("User deleted", "danger");
  };

  const openEdit = (user) => { setEditing(user); setModal("edit"); };
  const openDelete = (id) => { setDeleteId(id); setModal("confirm"); };

  const handleIdSearch = () => {
    const found = users.find(u => u.id.toLowerCase() === idSearch.trim().toLowerCase());
    setIdResult(found || "not_found");
  };

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [search, filterDesig, filterCompany]);

  return (
    <div style={styles.root}>
      {/* Notification Toast */}
      {notification && (
        <div style={{ ...styles.toast, ...(notification.type === "danger" ? styles.toastDanger : {}) }}>
          {notification.msg}
        </div>
      )}

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logoMark}><Icon.User /></div>
          <div>
            <div style={styles.appName}>UserVault</div>
            <div style={styles.appSub}>Management Console</div>
          </div>
        </div>
        <button style={styles.btnPrimary} onClick={() => setModal("add")}>
          <Icon.Add />&nbsp; Add User
        </button>
      </header>

      <main style={styles.main}>
        {/* Stats Bar */}
        <div style={styles.statsRow}>
          {[
            { label: "Total Users", value: users.length },
            { label: "Filtered", value: filtered.length },
            { label: "Companies", value: new Set(users.map(u => u.company)).size },
            { label: "Roles", value: new Set(users.map(u => u.designation)).size },
          ].map(s => (
            <div key={s.label} style={styles.statCard}>
              <div style={styles.statVal}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search by ID */}
        <div style={styles.idSearchRow}>
          <span style={styles.idLabel}>Search by ID</span>
          <div style={styles.idInputWrap}>
            <input
              style={styles.idInput}
              placeholder="e.g. USR-001"
              value={idSearch}
              onChange={e => { setIdSearch(e.target.value); setIdResult(null); }}
              onKeyDown={e => e.key === "Enter" && handleIdSearch()}
            />
            <button style={styles.idBtn} onClick={handleIdSearch}><Icon.Search /></button>
          </div>
          {idResult === "not_found" && <span style={styles.idNotFound}>No user found</span>}
          {idResult && idResult !== "not_found" && (
            <div style={styles.idResultCard}>
              <Avatar name={idResult.name} />
              <div>
                <div style={styles.idResultName}>{idResult.name}</div>
                <div style={styles.idResultMeta}>{idResult.id} · {idResult.designation} · {idResult.company}</div>
              </div>
              <button style={styles.iconBtnSm} onClick={() => openEdit(idResult)}><Icon.Edit /></button>
            </div>
          )}
        </div>

        {/* Filters & Search */}
        <div style={styles.filterBar}>
          <div style={styles.searchWrap}>
            <Icon.Search />
            <input
              style={styles.searchInput}
              placeholder="Search name, email, company…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={styles.filterGroup}>
            <Icon.Filter />
            <select style={styles.select} value={filterDesig} onChange={e => setFilterDesig(e.target.value)}>
              <option value="">All Designations</option>
              {designations.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select style={styles.select} value={filterCompany} onChange={e => setFilterCompany(e.target.value)}>
              <option value="">All Companies</option>
              {companies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {(filterDesig || filterCompany || search) && (
              <button style={styles.clearBtn} onClick={() => { setSearch(""); setFilterDesig(""); setFilterCompany(""); }}>
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["User", "Contact", "Designation", "Company", "Address", "Actions"].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} style={styles.empty}>No users match your search</td>
                </tr>
              ) : paginated.map((u, i) => (
                <tr key={u.id} style={{ ...styles.tr, animationDelay: `${i * 60}ms` }}>
                  <td style={styles.td}>
                    <div style={styles.userCell}>
                      <Avatar name={u.name} />
                      <div>
                        <div style={styles.userName}>{u.name}</div>
                        <div style={styles.userEmail}>{u.email}</div>
                        <Badge text={u.id} />
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}><span style={styles.muted}>{u.contact}</span></td>
                  <td style={styles.td}>{u.designation}</td>
                  <td style={styles.td}>{u.company}</td>
                  <td style={styles.td}><span style={styles.address}>{u.address}</span></td>
                  <td style={styles.td}>
                    <div style={styles.actions}>
                      <button style={styles.iconBtnSm} title="Edit" onClick={() => openEdit(u)}><Icon.Edit /></button>
                      <button style={{ ...styles.iconBtnSm, ...styles.iconBtnDanger }} title="Delete" onClick={() => openDelete(u.id)}><Icon.Delete /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={styles.pagination}>
            <span style={styles.pageInfo}>Page {page} of {totalPages}</span>
            <div style={styles.pageButtons}>
              <button style={styles.pageBtn} disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))}>‹ Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button key={n} style={{ ...styles.pageBtn, ...(n === page ? styles.pageBtnActive : {}) }} onClick={() => setPage(n)}>{n}</button>
              ))}
              <button style={styles.pageBtn} disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Next ›</button>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {modal === "add" && (
        <Modal title="Add New User" onClose={() => setModal(null)}>
          <UserForm onSubmit={handleAdd} submitLabel="Add User" onCancel={() => setModal(null)} />
        </Modal>
      )}
      {modal === "edit" && editing && (
        <Modal title={`Edit · ${editing.name}`} onClose={() => { setModal(null); setEditing(null); }}>
          <UserForm
            initial={{ name: editing.name, contact: editing.contact, email: editing.email, designation: editing.designation, company: editing.company, address: editing.address }}
            onSubmit={handleEdit}
            submitLabel="Update User"
            onCancel={() => { setModal(null); setEditing(null); }}
          />
        </Modal>
      )}
      {modal === "confirm" && (
        <ConfirmDialog
          message={`Are you sure you want to permanently delete this user? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => { setModal(null); setDeleteId(null); }}
        />
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0c0e14; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%,60% { transform: translateX(-6px); }
          40%,80% { transform: translateX(6px); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: scale(0.96) translateY(-10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(-20px) translateX(-50%); }
          to { opacity: 1; transform: translateY(0) translateX(-50%); }
        }
        tr { animation: fadeUp 0.3s ease both; }
        select option { background: #1a1e2e; }
      `}</style>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#0c0e14",
  surface: "#13161f",
  surfaceHover: "#191d29",
  border: "#242836",
  accent: "#4f8ef7",
  accentDim: "rgba(79,142,247,0.12)",
  danger: "#f05454",
  dangerDim: "rgba(240,84,84,0.12)",
  success: "#2dcc8f",
  successDim: "rgba(45,204,143,0.15)",
  text: "#e2e6f0",
  muted: "#7a85a0",
  subtle: "#474f68",
};

const styles = {
  root: {
    fontFamily: "'Sora', sans-serif",
    background: C.bg,
    minHeight: "100vh",
    color: C.text,
    position: "relative",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "18px 32px",
    borderBottom: `1px solid ${C.border}`,
    background: C.surface,
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  headerLeft: { display: "flex", alignItems: "center", gap: 14 },
  logoMark: {
    width: 46, height: 46,
    background: `linear-gradient(135deg, ${C.accent}, #7b5ea7)`,
    borderRadius: 12,
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#fff",
    flexShrink: 0,
  },
  appName: { fontSize: 18, fontWeight: 700, letterSpacing: "-0.3px" },
  appSub: { fontSize: 11, color: C.muted, letterSpacing: "0.5px", textTransform: "uppercase" },
  main: { padding: "28px 32px", maxWidth: 1300, margin: "0 auto" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 },
  statCard: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    padding: "18px 22px",
    transition: "border-color .2s",
  },
  statVal: { fontSize: 28, fontWeight: 700, color: C.accent },
  statLabel: { fontSize: 12, color: C.muted, marginTop: 4, textTransform: "uppercase", letterSpacing: "0.5px" },
  idSearchRow: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    gap: 14,
    flexWrap: "wrap",
    marginBottom: 20,
  },
  idLabel: { fontSize: 13, fontWeight: 600, color: C.muted, whiteSpace: "nowrap" },
  idInputWrap: { display: "flex", gap: 0 },
  idInput: {
    background: C.bg,
    border: `1px solid ${C.border}`,
    borderRight: "none",
    borderRadius: "8px 0 0 8px",
    color: C.text,
    padding: "8px 14px",
    fontSize: 13,
    fontFamily: "'JetBrains Mono', monospace",
    outline: "none",
    width: 140,
  },
  idBtn: {
    background: C.accent,
    border: "none",
    borderRadius: "0 8px 8px 0",
    color: "#fff",
    padding: "8px 14px",
    cursor: "pointer",
    display: "flex", alignItems: "center",
  },
  idNotFound: { fontSize: 13, color: C.danger },
  idResultCard: {
    display: "flex", alignItems: "center", gap: 12,
    background: C.bg,
    border: `1px solid ${C.border}`,
    borderRadius: 10,
    padding: "10px 14px",
    animation: "fadeUp .25s ease",
  },
  idResultName: { fontSize: 14, fontWeight: 600 },
  idResultMeta: { fontSize: 12, color: C.muted, marginTop: 2 },
  filterBar: {
    display: "flex",
    gap: 12,
    marginBottom: 18,
    flexWrap: "wrap",
    alignItems: "center",
  },
  searchWrap: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 10,
    padding: "9px 14px",
    flex: 1,
    minWidth: 220,
    color: C.muted,
  },
  searchInput: {
    background: "transparent",
    border: "none",
    outline: "none",
    color: C.text,
    fontSize: 14,
    width: "100%",
    fontFamily: "'Sora', sans-serif",
  },
  filterGroup: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", color: C.muted },
  select: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 10,
    color: C.text,
    padding: "9px 12px",
    fontSize: 13,
    outline: "none",
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
  },
  clearBtn: {
    background: "transparent",
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    color: C.muted,
    padding: "8px 14px",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
  },
  tableWrap: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 14,
    overflow: "hidden",
    overflowX: "auto",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "14px 18px",
    textAlign: "left",
    fontSize: 11,
    fontWeight: 600,
    color: C.muted,
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    borderBottom: `1px solid ${C.border}`,
    background: C.bg,
  },
  tr: {
    borderBottom: `1px solid ${C.border}`,
    transition: "background .15s",
  },
  td: {
    padding: "14px 18px",
    fontSize: 13,
    verticalAlign: "middle",
  },
  userCell: { display: "flex", alignItems: "center", gap: 12, minWidth: 200 },
  avatar: {
    width: 38, height: 38,
    borderRadius: 10,
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#fff",
    fontWeight: 700,
    fontSize: 13,
    flexShrink: 0,
  },
  userName: { fontWeight: 600, fontSize: 14 },
  userEmail: { fontSize: 12, color: C.muted, marginTop: 2 },
  badge: {
    display: "inline-block",
    background: C.accentDim,
    color: C.accent,
    border: `1px solid rgba(79,142,247,0.25)`,
    borderRadius: 5,
    padding: "2px 7px",
    fontSize: 10,
    fontFamily: "'JetBrains Mono', monospace",
    fontWeight: 500,
    marginTop: 4,
  },
  muted: { color: C.muted },
  address: { color: C.muted, fontSize: 12, maxWidth: 200, display: "block" },
  actions: { display: "flex", gap: 8 },
  empty: {
    textAlign: "center",
    padding: "50px 0",
    color: C.muted,
    fontSize: 14,
  },
  pagination: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    flexWrap: "wrap",
    gap: 12,
  },
  pageInfo: { fontSize: 13, color: C.muted },
  pageButtons: { display: "flex", gap: 6 },
  pageBtn: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    color: C.text,
    padding: "7px 13px",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
    transition: "background .15s",
    disabled: { opacity: 0.4, cursor: "not-allowed" },
  },
  pageBtnActive: {
    background: C.accent,
    borderColor: C.accent,
    color: "#fff",
  },
  overlay: {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.65)",
    backdropFilter: "blur(4px)",
    zIndex: 100,
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 20,
  },
  modal: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 16,
    width: "100%",
    maxWidth: 680,
    maxHeight: "90vh",
    overflowY: "auto",
    animation: "slideIn .25s ease",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: `1px solid ${C.border}`,
  },
  modalTitle: { fontSize: 17, fontWeight: 700 },
  form: { padding: "24px" },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  formActions: { display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 },
  fieldWrap: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 12, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.4px" },
  input: {
    background: C.bg,
    border: `1px solid ${C.border}`,
    borderRadius: 9,
    color: C.text,
    padding: "10px 14px",
    fontSize: 14,
    outline: "none",
    fontFamily: "'Sora', sans-serif",
    transition: "border-color .2s",
  },
  inputError: { borderColor: C.danger },
  errorMsg: { fontSize: 12, color: C.danger, marginTop: 2 },
  shake: { animation: "shake 0.4s ease" },
  btnPrimary: {
    background: `linear-gradient(135deg, ${C.accent}, #7b5ea7)`,
    border: "none",
    borderRadius: 10,
    color: "#fff",
    padding: "10px 20px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: 6,
    transition: "opacity .2s",
  },
  btnSecondary: {
    background: "transparent",
    border: `1px solid ${C.border}`,
    borderRadius: 10,
    color: C.text,
    padding: "10px 20px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
  },
  btnDanger: {
    background: C.danger,
    border: "none",
    borderRadius: 10,
    color: "#fff",
    padding: "10px 20px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
  },
  iconBtn: {
    background: "transparent",
    border: "none",
    color: C.muted,
    cursor: "pointer",
    padding: 4,
    display: "flex", alignItems: "center",
  },
  iconBtnSm: {
    background: C.bg,
    border: `1px solid ${C.border}`,
    borderRadius: 7,
    color: C.muted,
    cursor: "pointer",
    padding: "6px 8px",
    display: "flex", alignItems: "center",
    transition: "background .15s, color .15s",
  },
  iconBtnDanger: { "&:hover": { background: C.dangerDim, color: C.danger } },
  confirmBody: {
    padding: "28px 28px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
    textAlign: "center",
  },
  warnIcon: {
    width: 52, height: 52,
    background: C.dangerDim,
    border: `1px solid ${C.danger}`,
    borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: C.danger,
  },
  confirmMsg: { fontSize: 14, color: C.muted, maxWidth: 360, lineHeight: 1.6 },
  confirmActions: { display: "flex", gap: 10 },
  toast: {
    position: "fixed",
    top: 24,
    left: "50%",
    transform: "translateX(-50%)",
    background: C.successDim,
    border: `1px solid ${C.success}`,
    color: C.success,
    padding: "10px 22px",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 600,
    zIndex: 200,
    whiteSpace: "nowrap",
    animation: "toastIn .3s ease",
  },
  toastDanger: {
    background: C.dangerDim,
    borderColor: C.danger,
    color: C.danger,
  },
};
