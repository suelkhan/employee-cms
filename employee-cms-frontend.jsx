import { useState, useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { Search, Plus, ArrowLeft, Mail, Phone, MapPin, CalendarDays, Pencil, Trash2, X, Inbox, NotebookTabs } from "lucide-react";

const DEPARTMENTS = ["Engineering", "Design", "People Ops", "Sales", "Finance", "Marketing", "Operations", "Support"];

const DEPT_TOKENS = {
  "Engineering": { tab: "bg-teal-600", tint: "bg-teal-50", text: "text-teal-800", ring: "border-teal-600" },
  "Design": { tab: "bg-amber-500", tint: "bg-amber-50", text: "text-amber-800", ring: "border-amber-500" },
  "People Ops": { tab: "bg-rose-600", tint: "bg-rose-50", text: "text-rose-800", ring: "border-rose-600" },
  "Sales": { tab: "bg-slate-900", tint: "bg-slate-100", text: "text-slate-900", ring: "border-slate-900" },
  "Finance": { tab: "bg-violet-600", tint: "bg-violet-50", text: "text-violet-800", ring: "border-violet-600" },
  "Marketing": { tab: "bg-pink-600", tint: "bg-pink-50", text: "text-pink-800", ring: "border-pink-600" },
  "Operations": { tab: "bg-cyan-700", tint: "bg-cyan-50", text: "text-cyan-800", ring: "border-cyan-700" },
  "Support": { tab: "bg-orange-800", tint: "bg-orange-50", text: "text-orange-900", ring: "border-orange-800" },
};

function tokenFor(dept) {
  return DEPT_TOKENS[dept] || { tab: "bg-stone-500", tint: "bg-stone-100", text: "text-stone-700", ring: "border-stone-500" };
}

function initials(name = "") {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

const STATUS_DOT = { Active: "bg-teal-600", "On Leave": "bg-amber-500", Inactive: "bg-rose-600" };

const SEED = [
  { id: "EMP-1001", name: "Ananya Sharma", email: "ananya.sharma@company.com", phone: "+91 98200 11234", role: "Senior Product Designer", department: "Design", location: "Bengaluru, IN", joinDate: "2022-03-14", status: "Active" },
  { id: "EMP-1002", name: "Rohan Mehta", email: "rohan.mehta@company.com", phone: "+91 90210 45678", role: "Backend Engineer", department: "Engineering", location: "Pune, IN", joinDate: "2021-07-01", status: "Active" },
  { id: "EMP-1003", name: "Fatima Khan", email: "fatima.khan@company.com", phone: "+91 99887 66554", role: "HR Business Partner", department: "People Ops", location: "Ahmedabad, IN", joinDate: "2023-01-09", status: "On Leave" },
  { id: "EMP-1004", name: "Vikram Nair", email: "vikram.nair@company.com", phone: "+91 98450 33221", role: "Sales Manager", department: "Sales", location: "Mumbai, IN", joinDate: "2020-11-20", status: "Active" },
  { id: "EMP-1005", name: "Priya Iyer", email: "priya.iyer@company.com", phone: "+91 97654 11223", role: "Finance Analyst", department: "Finance", location: "Chennai, IN", joinDate: "2023-06-05", status: "Active" },
];

function nextId(employees) {
  const nums = employees.map((e) => parseInt(e.id.replace("EMP-", ""), 10)).filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 1000;
  return `EMP-${max + 1}`;
}

function WebGLBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.z = 12;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // scattered "index card" points — small rectangles standing in for filed cards
    const COUNT = 70;
    const positions = new Float32Array(COUNT * 3);
    const colorChoices = [
      new THREE.Color("#E8A33D"), // gold
      new THREE.Color("#2A9D8F"), // teal
      new THREE.Color("#14213D"), // navy
      new THREE.Color("#C1493D"), // rose
    ];
    const colors = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

      const c = colorChoices[Math.floor(Math.random() * colorChoices.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let frameId;
    let t = 0;

    function animate() {
      if (!reducedMotion) {
        t += 0.0022;
        points.rotation.y = t;
        points.rotation.x = Math.sin(t * 0.5) * 0.08;
      }
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }
    animate();

    function handleResize() {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="pointer-events-none absolute inset-0 -z-0" aria-hidden="true" />;
}

function Navbar({ onAdd, onHome }) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-stone-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <button onClick={onHome} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-900 text-amber-400">
            <NotebookTabs size={18} strokeWidth={2} />
          </span>
          <div className="text-left leading-none">
            <p className="font-serif text-lg italic text-stone-900">Roster</p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-stone-500">Employee Directory</p>
          </div>
        </button>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus size={16} />
          Add employee
        </button>
      </div>
    </header>
  );
}

function StatPill({ label, value, accent }) {
  return (
    <div className="flex min-w-[130px] flex-1 items-center gap-3 rounded-lg border border-stone-200 bg-white px-4 py-3 shadow-sm">
      <span className={`h-8 w-1 rounded-full ${accent}`} />
      <div>
        <p className="font-serif text-2xl leading-none text-stone-900">{value}</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-stone-500">{label}</p>
      </div>
    </div>
  );
}

function EmployeeCard({ employee, onOpen }) {
  const token = tokenFor(employee.department);
  return (
    <button
      onClick={() => onOpen(employee.id)}
      className="group flex overflow-hidden rounded-lg border border-stone-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <span className={`w-2 shrink-0 ${token.tab}`} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-serif text-sm font-semibold ${token.tint} ${token.text}`}>
              {initials(employee.name)}
            </span>
            <div>
              <p className="font-serif text-lg leading-tight text-stone-900">{employee.name}</p>
              <p className="text-sm text-stone-500">{employee.role}</p>
            </div>
          </div>
          <span className="font-mono text-[10px] text-stone-400">{employee.id}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide ${token.tint} ${token.text}`}>
            {employee.department}
          </span>
          <span className="flex items-center gap-1 text-xs text-stone-500">
            <MapPin size={12} />
            {employee.location || "—"}
          </span>
          <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-stone-500">
            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[employee.status] || "bg-stone-400"}`} />
            {employee.status}
          </span>
        </div>
      </div>
    </button>
  );
}

const FIELD_CLS = "w-full rounded-md border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition";
const LABEL_CLS = "mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-stone-500";
const STATUSES = ["Active", "On Leave", "Inactive"];

function EmployeeForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    email: initial?.email || "",
    phone: initial?.phone || "",
    role: initial?.role || "",
    department: initial?.department || DEPARTMENTS[0],
    location: initial?.location || "",
    joinDate: initial?.joinDate || new Date().toISOString().slice(0, 10),
    status: initial?.status || "Active",
  });
  const [errors, setErrors] = useState({});

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Enter the employee's full name.";
    if (!form.email.trim()) next.email = "Enter a work email.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email.";
    if (!form.role.trim()) next.role = "Enter a job title.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={LABEL_CLS}>Full name</label>
          <input className={FIELD_CLS} placeholder="e.g. Ananya Sharma" value={form.name} onChange={(e) => update("name", e.target.value)} />
          {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
        </div>
        <div>
          <label className={LABEL_CLS}>Work email</label>
          <input type="email" className={FIELD_CLS} placeholder="name@company.com" value={form.email} onChange={(e) => update("email", e.target.value)} />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
        </div>
        <div>
          <label className={LABEL_CLS}>Phone</label>
          <input className={FIELD_CLS} placeholder="+91 90000 00000" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
        </div>
        <div>
          <label className={LABEL_CLS}>Job title</label>
          <input className={FIELD_CLS} placeholder="e.g. Backend Engineer" value={form.role} onChange={(e) => update("role", e.target.value)} />
          {errors.role && <p className="mt-1 text-xs text-rose-600">{errors.role}</p>}
        </div>
        <div>
          <label className={LABEL_CLS}>Department</label>
          <select className={FIELD_CLS} value={form.department} onChange={(e) => update("department", e.target.value)}>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className={LABEL_CLS}>Location</label>
          <input className={FIELD_CLS} placeholder="e.g. Ahmedabad, IN" value={form.location} onChange={(e) => update("location", e.target.value)} />
        </div>
        <div>
          <label className={LABEL_CLS}>Joining date</label>
          <input type="date" className={FIELD_CLS} value={form.joinDate} onChange={(e) => update("joinDate", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className={LABEL_CLS}>Status</label>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => update("status", s)}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                  form.status === s ? "border-slate-900 bg-slate-900 text-white" : "border-stone-300 bg-white text-stone-500 hover:border-slate-400"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-lg border border-stone-300 px-6 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-stone-100">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon size={15} className="mt-0.5 shrink-0 text-stone-400" />
      <div>
        <dt className="font-mono text-[10px] uppercase tracking-wider text-stone-500">{label}</dt>
        <dd className="text-sm text-stone-900">{value}</dd>
      </div>
    </div>
  );
}

function DashboardView({ employees, onOpen, onAdd }) {
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("All");

  const presentDepartments = useMemo(() => {
    const set = new Set(employees.map((e) => e.department));
    return DEPARTMENTS.filter((d) => set.has(d));
  }, [employees]);

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      const matchesDept = dept === "All" || e.department === dept;
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.id.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [employees, dept, query]);

  const activeCount = employees.filter((e) => e.status === "Active").length;

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="relative mb-8 flex min-h-[220px] flex-col justify-center gap-1.5 overflow-hidden rounded-lg">
        <WebGLBackground />
        <div className="relative z-10">
          <p className="font-mono text-xs uppercase tracking-widest text-amber-700">
            {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
          </p>
          <h1 className="font-serif text-4xl italic text-stone-900">The full roster</h1>
          <p className="max-w-xl text-sm text-stone-500">
            Every person on the team, filed by department like an index — search, open a card, and edit the record right there.
          </p>
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-3">
        <StatPill label="Total headcount" value={employees.length} accent="bg-slate-900" />
        <StatPill label="Active today" value={activeCount} accent="bg-teal-600" />
        <StatPill label="Departments" value={presentDepartments.length} accent="bg-amber-500" />
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, role, ID…"
            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setDept("All")}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${dept === "All" ? "border-transparent bg-slate-900 text-white" : "border-stone-300 bg-white text-stone-500 hover:border-slate-400"}`}
          >
            All
          </button>
          {presentDepartments.map((d) => {
            const token = tokenFor(d);
            return (
              <button
                key={d}
                onClick={() => setDept(d)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${dept === d ? `border-transparent text-white ${token.tab}` : "border-stone-300 bg-white text-stone-500 hover:border-slate-400"}`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-stone-300 bg-white/60 py-16 text-center">
          <Inbox size={28} className="text-stone-400" />
          <p className="font-serif text-xl text-stone-900">{query || dept !== "All" ? "No one matches that filter" : "The roster is empty"}</p>
          <p className="max-w-sm text-sm text-stone-500">
            {query || dept !== "All" ? "Try a different name, role, or clear the department filter." : "Add your first employee to start building the directory."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((employee) => (
            <EmployeeCard key={employee.id} employee={employee} onOpen={onOpen} />
          ))}
        </div>
      )}
    </main>
  );
}

function AddView({ onCreate, onBack }) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <button onClick={onBack} className="mb-6 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900">
        <ArrowLeft size={15} />
        Back to roster
      </button>
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-amber-700">New record</p>
        <h1 className="font-serif text-3xl italic text-stone-900">Add an employee</h1>
        <p className="mt-1 text-sm text-stone-500">File a new card into the roster.</p>
      </div>
      <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <EmployeeForm submitLabel="Add to roster" onSubmit={onCreate} />
      </div>
    </main>
  );
}

function DetailView({ employee, onBack, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const token = tokenFor(employee.department);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <button onClick={onBack} className="mb-6 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900">
        <ArrowLeft size={15} />
        Back to roster
      </button>

      {editing ? (
        <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-amber-700">Editing</p>
              <h1 className="font-serif text-3xl italic text-stone-900">{employee.name}</h1>
            </div>
            <button onClick={() => setEditing(false)} className="flex h-8 w-8 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100" aria-label="Cancel edit">
              <X size={16} />
            </button>
          </div>
          <EmployeeForm
            initial={employee}
            submitLabel="Save changes"
            onSubmit={(form) => { onUpdate(form); setEditing(false); }}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
          <div className="flex">
            <span className={`w-2 shrink-0 ${token.tab}`} />
            <div className="flex-1 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-serif text-lg font-semibold ${token.tint} ${token.text}`}>
                    {initials(employee.name)}
                  </span>
                  <div>
                    <h1 className="font-serif text-2xl italic text-stone-900">{employee.name}</h1>
                    <p className="text-sm text-stone-500">{employee.role}</p>
                    <p className="font-mono text-[10px] text-stone-400">{employee.id}</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-stone-500">
                  <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[employee.status] || "bg-stone-400"}`} />
                  {employee.status}
                </span>
              </div>

              <div className="my-6 h-px bg-stone-200" />

              <dl className="grid gap-4 sm:grid-cols-2">
                <Detail icon={Mail} label="Email" value={employee.email} />
                <Detail icon={Phone} label="Phone" value={employee.phone || "—"} />
                <Detail icon={MapPin} label="Location" value={employee.location || "—"} />
                <Detail
                  icon={CalendarDays}
                  label="Joined"
                  value={employee.joinDate ? new Date(employee.joinDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                />
              </dl>

              <div className="mt-4">
                <span className={`inline-block rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide ${token.tint} ${token.text}`}>
                  {employee.department}
                </span>
              </div>

              <div className="mt-8 flex flex-wrap gap-2.5">
                <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800">
                  <Pencil size={14} />
                  Edit record
                </button>
                {!confirmingDelete ? (
                  <button onClick={() => setConfirmingDelete(true)} className="flex items-center gap-1.5 rounded-lg border border-rose-300 px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50">
                    <Trash2 size={14} />
                    Remove from roster
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2">
                    <span className="text-sm text-rose-700">Remove {employee.name}?</span>
                    <button onClick={onDelete} className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700">Confirm</button>
                    <button onClick={() => setConfirmingDelete(false)} className="rounded-md px-3 py-1.5 text-xs font-medium text-stone-500 hover:bg-white">Cancel</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function EmployeeCMS() {
  const [employees, setEmployees] = useState(SEED);
  const [view, setView] = useState({ name: "dashboard" });

  function goHome() { setView({ name: "dashboard" }); }
  function goAdd() { setView({ name: "add" }); }
  function goDetail(id) { setView({ name: "detail", id }); }

  function handleCreate(form) {
    const created = { ...form, id: nextId(employees) };
    setEmployees((prev) => [created, ...prev]);
    goDetail(created.id);
  }

  function handleUpdate(id, form) {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...form, id } : e)));
  }

  function handleDelete(id) {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    goHome();
  }

  const activeEmployee = view.name === "detail" ? employees.find((e) => e.id === view.id) : null;

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900">
      <Navbar onAdd={goAdd} onHome={goHome} />

      {view.name === "dashboard" && <DashboardView employees={employees} onOpen={goDetail} onAdd={goAdd} />}
      {view.name === "add" && <AddView onCreate={handleCreate} onBack={goHome} />}
      {view.name === "detail" && activeEmployee && (
        <DetailView
          employee={activeEmployee}
          onBack={goHome}
          onUpdate={(form) => handleUpdate(activeEmployee.id, form)}
          onDelete={() => handleDelete(activeEmployee.id)}
        />
      )}
      {view.name === "detail" && !activeEmployee && (
        <main className="mx-auto max-w-2xl px-6 py-16 text-center">
          <p className="font-serif text-2xl text-stone-900">No record with that ID</p>
          <button onClick={goHome} className="mt-6 inline-block text-sm font-medium text-slate-900 underline">Back to roster</button>
        </main>
      )}
    </div>
  );
}
