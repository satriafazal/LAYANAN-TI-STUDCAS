import { FormEvent, ReactNode, useMemo, useState } from "react";

type Role = "employee" | "admin" | "technician";
type Status = "Diterima" | "Ditugaskan" | "Sedang Diproses" | "Selesai";
type Ticket = {
  id: string;
  requester: string;
  department: string;
  category: string;
  title: string;
  description: string;
  location: string;
  technician: string;
  status: Status;
  priority: "Rendah" | "Sedang" | "Tinggi";
  date: string;
  updated: string;
  notes: string[];
  attachment?: string;
};

const seed: Ticket[] = [
  {
    id: "TI-2026-0142",
    requester: "Hanny Umayah",
    department: "Human Resources",
    category: "Jaringan",
    title: "Kendala Akses Jaringan Ruang Rapat",
    description: "Pengguna tidak dapat mengakses jaringan internet ketika berada di ruang rapat.",
    location: "Ruang Rapat Lantai 2",
    technician: "Tim Infrastruktur",
    status: "Sedang Diproses",
    priority: "Tinggi",
    date: "18 Mei 2026",
    updated: "Hari ini, 10:32",
    attachment: "screenshot-jaringan.png",
    notes: [
      "Tim Infrastruktur sedang melakukan pemeriksaan access point lantai 2.",
      "Tiket telah ditugaskan kepada Tim Infrastruktur.",
    ],
  },
  {
    id: "TI-2026-0138",
    requester: "Hanny Umayah",
    department: "Human Resources",
    category: "Software",
    title: "Aplikasi HRIS tidak dapat dibuka",
    description: "Aplikasi HRIS menampilkan pesan error saat proses login.",
    location: "Ruang HR Lantai 3",
    technician: "Rizky Maulana",
    status: "Selesai",
    priority: "Sedang",
    date: "16 Mei 2026",
    updated: "17 Mei 2026, 14:20",
    notes: ["Cache aplikasi telah dibersihkan dan akses kembali normal."],
  },
  {
    id: "TI-2026-0131",
    requester: "Hanny Umayah",
    department: "Human Resources",
    category: "Hardware",
    title: "Printer tidak merespons",
    description: "Printer area HR tidak menerima antrean cetak dari komputer.",
    location: "Ruang HR Lantai 3",
    technician: "Dimas Pratama",
    status: "Ditugaskan",
    priority: "Rendah",
    date: "14 Mei 2026",
    updated: "15 Mei 2026, 09:05",
    notes: ["Tiket telah ditugaskan kepada Dimas Pratama."],
  },
  {
    id: "TI-2026-0125",
    requester: "Nadia Putri",
    department: "Finance",
    category: "Akses Akun",
    title: "Reset kata sandi ERP",
    description: "Akun ERP terkunci setelah percobaan login beberapa kali.",
    location: "Finance Lantai 4",
    technician: "Siti Rahma",
    status: "Diterima",
    priority: "Sedang",
    date: "13 Mei 2026",
    updated: "13 Mei 2026, 15:10",
    notes: ["Permintaan telah diterima oleh Helpdesk."],
  },
  {
    id: "TI-2026-0119",
    requester: "Andi Saputra",
    department: "Sales",
    category: "Hardware",
    title: "Layar laptop berkedip",
    description: "Layar laptop berkedip setelah digunakan sekitar 20 menit.",
    location: "Sales Lantai 5",
    technician: "Dimas Pratama",
    status: "Sedang Diproses",
    priority: "Tinggi",
    date: "12 Mei 2026",
    updated: "Hari ini, 09:45",
    notes: ["Pemeriksaan kabel fleksibel dan driver display sedang dilakukan."],
  },
  {
    id: "TI-2026-0112",
    requester: "Maya Lestari",
    department: "Legal",
    category: "Software",
    title: "Lisensi aplikasi PDF berakhir",
    description: "Aplikasi PDF editor meminta aktivasi ulang lisensi.",
    location: "Legal Lantai 6",
    technician: "Rizky Maulana",
    status: "Selesai",
    priority: "Rendah",
    date: "10 Mei 2026",
    updated: "11 Mei 2026, 16:15",
    notes: ["Lisensi berhasil diperbarui untuk satu tahun."],
  },
];

const labels: Record<Role, string> = {
  employee: "Karyawan",
  admin: "Admin Helpdesk",
  technician: "Teknisi",
};
const nav = {
  employee: [
    ["dashboard", "Dashboard", "grid"],
    ["create", "Buat Permintaan", "plus"],
    ["track", "Lacak Tiket", "search"],
    ["history", "Riwayat Laporan", "history"],
  ],
  admin: [
    ["dashboard", "Dashboard", "grid"],
    ["all", "Semua Tiket", "ticket"],
    ["assignment", "Penugasan", "assign"],
    ["technicians", "Manajemen Teknisi", "users"],
    ["reports", "Laporan", "chart"],
  ],
  technician: [
    ["dashboard", "Dashboard", "grid"],
    ["assigned", "Tiket Ditugaskan", "ticket"],
    ["active", "Sedang Ditangani", "process"],
    ["completed", "Riwayat Selesai", "history"],
  ],
};

const paths: Record<string, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </>
  ),
  ticket: (
    <>
      <path d="M4 5h16v5a2 2 0 0 0 0 4v5H4v-5a2 2 0 0 0 0-4Z" />
      <path d="M13 5v14" />
    </>
  ),
  assign: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c.7-4 2.6-6 6-6s5.3 2 6 6M16 8h5M18.5 5.5v5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 20c.6-4 2.6-6 6-6s5.4 2 6 6M15 15c3-.6 5.3 1 6 4" />
    </>
  ),
  chart: <path d="M5 20V10M12 20V4M19 20v-7" />,
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12 4 4L19 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  process: (
    <>
      <path d="M20 12a8 8 0 1 1-2.3-5.7L20 8" />
      <path d="M20 3v5h-5" />
    </>
  ),
  done: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.5 2.5L16 9" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 15v5h16v-5" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  filter: <path d="M4 5h16M7 12h10M10 19h4" />,
  file: (
    <>
      <path d="M6 3h8l4 4v14H6Z" />
      <path d="M14 3v5h5M9 13h6M9 17h5" />
    </>
  ),
  headset: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <path d="M4 13h3v6H5a1 1 0 0 1-1-1ZM20 13h-3v6h2a1 1 0 0 0 1-1ZM17 19c0 2-2 2-4 2" />
    </>
  ),
  arrow: <path d="M5 12h14M14 7l5 5-5 5" />,
  down: <path d="m6 9 6 6 6-6" />,
};
function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function Badge({ status }: { status: Status }) {
  return (
    <span
      className={`badge ${status === "Diterima" ? "blue" : status === "Ditugaskan" ? "purple" : status === "Sedang Diproses" ? "orange" : "green"}`}
    >
      <i />
      {status}
    </span>
  );
}
function Button({
  children,
  onClick,
  variant = "",
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button className={`button ${variant}`} onClick={onClick} type={type} disabled={disabled}>
      {children}
    </button>
  );
}
function Title({
  kicker,
  title,
  text,
  action,
}: {
  kicker: string;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="title">
      <div>
        <span>{kicker}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {action}
    </div>
  );
}
function Stat({
  label,
  value,
  icon,
  tone,
  foot,
}: {
  label: string;
  value: number;
  icon: string;
  tone: string;
  foot: string;
}) {
  return (
    <div className="stat">
      <div>
        <p>{label}</p>
        <strong>{String(value).padStart(2, "0")}</strong>
        <small>{foot}</small>
      </div>
      <span className={tone}>
        <Icon name={icon} />
      </span>
    </div>
  );
}

function Sidebar({
  role,
  page,
  go,
  open,
  close,
}: {
  role: Role;
  page: string;
  go: (p: string) => void;
  open: boolean;
  close: () => void;
}) {
  return (
    <>
      <button className={`shade ${open ? "show" : ""}`} onClick={close} />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <b>
            <Icon name="headset" />
          </b>
          <div>
            <strong>PORTAL BANTUAN</strong>
            <span>IT HELPDESK SYSTEM</span>
          </div>
          <button onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <small>{labels[role]} Portal</small>
        <nav>
          {nav[role].map(([key, label, icon]) => (
            <button
              className={page === key ? "active" : ""}
              key={key}
              onClick={() => {
                go(key);
                close();
              }}
            >
              <Icon name={icon} size={19} />
              {label}
            </button>
          ))}
        </nav>
        <div className="support">
          <Icon name="headset" />
          <div>
            <strong>Butuh bantuan?</strong>
            <span>helpdesk@kantor.co.id</span>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header({
  role,
  switchRole,
  menu,
}: {
  role: Role;
  switchRole: (r: Role) => void;
  menu: () => void;
}) {
  const [open, setOpen] = useState(false);
  const person =
    role === "employee"
      ? ["HU", "Hanny Umayah", "Human Resources"]
      : role === "admin"
        ? ["AR", "Alya Rahman", "Admin Helpdesk"]
        : ["RM", "Rizky Maulana", "Teknisi Software"];
  return (
    <header>
      <button className="hamburger" onClick={menu}>
        <Icon name="menu" />
      </button>
      <div className="spacer" />
      <div className="role-switch">
        <small>Mode Demo</small>
        <button onClick={() => setOpen(!open)}>
          {labels[role]} <Icon name="down" size={13} />
        </button>
        {open && (
          <div>
            {(Object.keys(labels) as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => {
                  switchRole(r);
                  setOpen(false);
                }}
              >
                {labels[r]}
                {r === role && <Icon name="check" size={15} />}
              </button>
            ))}
          </div>
        )}
      </div>
      <button className="bell">
        <Icon name="bell" size={19} />
        <i />
      </button>
      <div className="profile">
        <b>{person[0]}</b>
        <div>
          <strong>{person[1]}</strong>
          <span>{person[2]}</span>
        </div>
      </div>
    </header>
  );
}

function TicketTable({
  tickets,
  mode = "user",
  view,
}: {
  tickets: Ticket[];
  mode?: "user" | "admin" | "tech";
  view: (t: Ticket) => void;
}) {
  if (!tickets.length) return <Empty />;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nomor Tiket</th>
            {mode === "admin" && <th>Pemohon</th>}
            <th>Kategori</th>
            <th>{mode === "tech" ? "Kendala" : "Tanggal"}</th>
            {mode === "admin" && (
              <>
                <th>Prioritas</th>
                <th>Teknisi</th>
              </>
            )}
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.id}>
              <td>
                <button className="id" onClick={() => view(t)}>
                  {t.id}
                </button>
              </td>
              {mode === "admin" && (
                <td>
                  <b className="person">
                    {t.requester.slice(0, 1)}
                    <span>
                      {t.requester}
                      <small>{t.department}</small>
                    </span>
                  </b>
                </td>
              )}
              <td>{t.category}</td>
              <td className={mode === "tech" ? "issue" : ""}>
                {mode === "tech" ? t.title : t.date}
              </td>
              {mode === "admin" && (
                <>
                  <td>
                    <em className={`priority ${t.priority}`}>{t.priority}</em>
                  </td>
                  <td>{t.technician || "Belum ditugaskan"}</td>
                </>
              )}
              <td>
                <Badge status={t.status} />
              </td>
              <td>
                <button className="view" onClick={() => view(t)}>
                  <Icon name="eye" size={16} /> Detail
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Empty() {
  return (
    <div className="empty">
      <span>
        <Icon name="ticket" />
      </span>
      <strong>Belum ada laporan</strong>
      <p>Tiket yang sesuai akan tampil di sini.</p>
    </div>
  );
}
function Panel({
  title,
  text,
  children,
  action,
}: {
  title: string;
  text: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function DashboardUser({
  tickets,
  go,
  view,
}: {
  tickets: Ticket[];
  go: (p: string) => void;
  view: (t: Ticket) => void;
}) {
  const mine = tickets.filter((t) => t.requester === "Hanny Umayah");
  return (
    <>
      <Title
        kicker="Senin, 18 Mei 2026"
        title="Halo, Hanny!"
        text="Pantau dan kelola seluruh permintaan bantuan TI Anda di sini."
        action={
          <Button onClick={() => go("create")}>
            <Icon name="plus" size={17} /> Buat Permintaan Bantuan
          </Button>
        }
      />
      <div className="stats">
        <Stat
          label="Total Tiket"
          value={mine.length}
          icon="ticket"
          tone="navy"
          foot="Semua laporan"
        />
        <Stat
          label="Menunggu"
          value={mine.filter((t) => ["Diterima", "Ditugaskan"].includes(t.status)).length}
          icon="clock"
          tone="blue"
          foot="Menunggu tindak lanjut"
        />
        <Stat
          label="Diproses"
          value={mine.filter((t) => t.status === "Sedang Diproses").length}
          icon="process"
          tone="orange"
          foot="Sedang ditangani"
        />
        <Stat
          label="Selesai"
          value={mine.filter((t) => t.status === "Selesai").length}
          icon="done"
          tone="green"
          foot="Berhasil diselesaikan"
        />
      </div>
      <div className="hero">
        <b>
          <Icon name="headset" size={32} />
        </b>
        <div>
          <span>LAYANAN HELPDESK TI</span>
          <h2>Ada kendala teknologi hari ini?</h2>
          <p>Laporkan masalah Anda dan tim kami akan segera membantu menanganinya.</p>
        </div>
        <Button onClick={() => go("create")}>
          Buat Tiket Baru <Icon name="arrow" size={17} />
        </Button>
      </div>
      <Panel
        title="Tiket Terbaru"
        text="Permintaan bantuan yang baru saja Anda ajukan."
        action={
          <button className="link" onClick={() => go("history")}>
            Lihat Semua <Icon name="arrow" size={15} />
          </button>
        }
      >
        <TicketTable tickets={mine.slice(0, 4)} view={view} />
      </Panel>
    </>
  );
}

function Request({ submit }: { submit: (data: Partial<Ticket>) => void }) {
  const [file, setFile] = useState("");
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    submit({
      requester: String(d.get("requester")),
      department: String(d.get("department")),
      category: String(d.get("category")),
      title: String(d.get("title")),
      description: String(d.get("description")),
      location: String(d.get("location")),
      attachment: file,
    });
  }
  return (
    <>
      <Title
        kicker="Portal Karyawan"
        title="Buat Permintaan Bantuan"
        text="Ceritakan kendala TI yang Anda alami. Informasi lengkap membantu kami menangani lebih cepat."
      />
      <form className="form" onSubmit={send}>
        <Section n="01" title="Informasi Pemohon" text="Pastikan informasi berikut sudah sesuai." />
        <div className="form-grid">
          <Field label="Nama Pemohon">
            <input name="requester" defaultValue="Hanny Umayah" required />
          </Field>
          <Field label="Departemen">
            <select name="department" defaultValue="Human Resources">
              <option>Human Resources</option>
              <option>Finance</option>
              <option>Sales</option>
            </select>
          </Field>
        </div>
        <hr />
        <Section
          n="02"
          title="Detail Kendala"
          text="Berikan detail masalah agar teknisi dapat melakukan diagnosis awal."
        />
        <div className="form-grid">
          <Field label="Kategori Masalah">
            <select name="category" defaultValue="" required>
              <option value="" disabled>
                Pilih kategori
              </option>
              <option>Jaringan</option>
              <option>Hardware</option>
              <option>Software</option>
              <option>Akses Akun</option>
            </select>
          </Field>
          <Field label="Lokasi Kejadian">
            <input name="location" placeholder="Contoh: Ruang Rapat Lantai 2" required />
          </Field>
          <Field label="Judul Kendala" full>
            <input name="title" placeholder="Tuliskan ringkasan kendala" required />
          </Field>
          <Field label="Deskripsi Masalah" full>
            <textarea
              name="description"
              rows={5}
              placeholder="Jelaskan apa yang terjadi, kapan dimulai, dan pesan error yang muncul..."
              required
            />
          </Field>
          <Field label="Lampiran atau Screenshot (Opsional)" full>
            <label className="upload">
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                onChange={(e) => setFile(e.target.files?.[0]?.name || "")}
              />
              <span>
                <Icon name="upload" />
              </span>
              <strong>{file || "Klik untuk unggah atau tarik file ke sini"}</strong>
              <small>{file ? "File siap dilampirkan" : "PNG, JPG, atau PDF hingga 5 MB"}</small>
            </label>
          </Field>
        </div>
        <div className="form-actions">
          <p>
            <Icon name="done" size={16} /> Nomor tiket dibuat otomatis setelah dikirim.
          </p>
          <Button type="submit">
            Kirim Permintaan <Icon name="arrow" size={17} />
          </Button>
        </div>
      </form>
    </>
  );
}
function Section({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="section-title">
      <span>{n}</span>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
    </div>
  );
}
function Field({
  label,
  full = false,
  children,
}: {
  label: string;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`field ${full ? "full" : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Timeline({ status }: { status: Status }) {
  const steps: Status[] = ["Diterima", "Ditugaskan", "Sedang Diproses", "Selesai"];
  const active = steps.indexOf(status);
  return (
    <div className="timeline">
      {steps.map((s, i) => (
        <div className={i <= active ? "done" : ""} key={s}>
          <b>{i < active ? <Icon name="check" size={13} /> : i + 1}</b>
          <span>
            <strong>{s}</strong>
            <small>
              {i === active ? "Status saat ini" : i < active ? "Telah selesai" : "Menunggu"}
            </small>
          </span>
        </div>
      ))}
    </div>
  );
}
function TicketSummary({ t }: { t: Ticket }) {
  return (
    <div className="summary">
      <div className="summary-head">
        <div>
          <small>Nomor Tiket</small>
          <h2>{t.id}</h2>
        </div>
        <Badge status={t.status} />
      </div>
      <h3>{t.title}</h3>
      <div className="meta">
        <div>
          <span>Kategori</span>
          <strong>{t.category}</strong>
        </div>
        <div>
          <span>Tanggal Diajukan</span>
          <strong>{t.date}</strong>
        </div>
        <div>
          <span>Lokasi</span>
          <strong>{t.location}</strong>
        </div>
        <div>
          <span>Teknisi</span>
          <strong>{t.technician || "Belum ditugaskan"}</strong>
        </div>
      </div>
      <div className="description">
        <span>Deskripsi Masalah</span>
        <p>{t.description}</p>
      </div>
    </div>
  );
}

function Track({ tickets, initial }: { tickets: Ticket[]; initial: Ticket | null }) {
  const [input, setInput] = useState(initial?.id || "TI-2026-0142"),
    [result, setResult] = useState<Ticket | null>(initial || tickets[0]),
    [searched, setSearched] = useState(false);
  const find = () => {
    setResult(tickets.find((t) => t.id.toLowerCase() === input.trim().toLowerCase()) || null);
    setSearched(true);
  };
  return (
    <>
      <Title
        kicker="Portal Karyawan"
        title="Lacak Status Tiket"
        text="Masukkan nomor tiket untuk melihat progres penanganan secara real-time."
      />
      <div className="track-search">
        <Field label="Nomor Tiket">
          <div>
            <Icon name="ticket" size={18} />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Contoh: TI-2026-0142"
            />
          </div>
        </Field>
        <Button onClick={find}>
          <Icon name="search" size={17} /> Cari Tiket
        </Button>
      </div>
      {!result && searched ? (
        <Empty />
      ) : (
        result && (
          <div className="track-grid">
            <div>
              <TicketSummary t={result} />
              <Panel title="Progres Penanganan" text={`Pembaruan terakhir ${result.updated}`}>
                <Timeline status={result.status} />
              </Panel>
            </div>
            <Panel title="Catatan Pembaruan" text="Informasi terbaru dari petugas">
              <div className="notes">
                {result.notes.map((n, i) => (
                  <div key={n}>
                    <b>{i ? "HD" : "TI"}</b>
                    <span>
                      <strong>{i ? "Admin Helpdesk" : result.technician || "Helpdesk"}</strong>
                      <small>{i ? "18 Mei, 09:12" : result.updated}</small>
                      <p>{n}</p>
                    </span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        )
      )}
    </>
  );
}

function Toolbar({
  query,
  setQuery,
  status,
  setStatus,
}: {
  query: string;
  setQuery: (v: string) => void;
  status: string;
  setStatus: (v: string) => void;
}) {
  return (
    <div className="toolbar">
      <label>
        <Icon name="search" size={17} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari tiket, pemohon, atau kategori..."
        />
      </label>
      <label>
        <Icon name="filter" size={16} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Semua">Semua Status</option>
          <option>Diterima</option>
          <option>Ditugaskan</option>
          <option>Sedang Diproses</option>
          <option>Selesai</option>
        </select>
      </label>
    </div>
  );
}
function TicketList({
  tickets,
  view,
  mode = "user",
  title = "Riwayat Laporan",
  text = "Seluruh permintaan bantuan yang pernah diajukan.",
  fixed,
}: {
  tickets: Ticket[];
  view: (t: Ticket) => void;
  mode?: "user" | "admin";
  title?: string;
  text?: string;
  fixed?: (t: Ticket) => boolean;
}) {
  const [q, setQ] = useState(""),
    [status, setStatus] = useState("Semua");
  const list = tickets.filter(
    (t) =>
      (!fixed || fixed(t)) &&
      (status === "Semua" || t.status === status) &&
      `${t.id} ${t.title} ${t.requester} ${t.category}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <Title
        kicker={mode === "admin" ? "Admin Helpdesk" : "Portal Karyawan"}
        title={title}
        text={text}
      />
      <Panel title={`${list.length} tiket ditemukan`} text="Data simulasi portal bantuan TI">
        <Toolbar query={q} setQuery={setQ} status={status} setStatus={setStatus} />
        <TicketTable tickets={list} mode={mode} view={view} />
      </Panel>
    </>
  );
}

function Trend() {
  return (
    <div className="chartbox">
      <div className="axis">
        <span>40</span>
        <span>30</span>
        <span>20</span>
        <span>10</span>
        <span>0</span>
      </div>
      <svg viewBox="0 0 600 180" preserveAspectRatio="none">
        <path className="gridlines" d="M0 15H600M0 55H600M0 95H600M0 135H600M0 175H600" />
        <path className="area" d="M0 145 100 118 200 129 300 62 400 88 500 40 600 55V180H0Z" />
        <path className="line" d="M0 145 100 118 200 129 300 62 400 88 500 40 600 55" />
      </svg>
      <div className="days">
        <span>Sen</span>
        <span>Sel</span>
        <span>Rab</span>
        <span>Kam</span>
        <span>Jum</span>
        <span>Sab</span>
        <span>Min</span>
      </div>
    </div>
  );
}
function AdminHome({
  tickets,
  go,
  view,
}: {
  tickets: Ticket[];
  go: (p: string) => void;
  view: (t: Ticket) => void;
}) {
  return (
    <>
      <Title
        kicker="Senin, 18 Mei 2026"
        title="Dashboard Helpdesk"
        text="Ringkasan operasional dan performa layanan bantuan TI hari ini."
        action={
          <Button onClick={() => go("all")}>
            <Icon name="ticket" size={17} /> Kelola Semua Tiket
          </Button>
        }
      />
      <div className="stats">
        <Stat
          label="Total Tiket"
          value={128}
          icon="ticket"
          tone="navy"
          foot="+12% dari bulan lalu"
        />
        <Stat label="Tiket Baru" value={8} icon="plus" tone="blue" foot="Perlu ditinjau" />
        <Stat
          label="Sedang Diproses"
          value={18}
          icon="process"
          tone="orange"
          foot="Dalam penanganan"
        />
        <Stat label="Selesai" value={94} icon="done" tone="green" foot="73,4% resolution rate" />
      </div>
      <div className="charts">
        <Panel title="Tren Laporan Mingguan" text="Jumlah tiket masuk dalam 7 hari terakhir.">
          <Trend />
        </Panel>
        <Panel title="Kategori Masalah" text="Distribusi tiket berdasarkan kategori.">
          <div className="donut-wrap">
            <div className="donut">
              <span>
                <strong>128</strong>Total Tiket
              </span>
            </div>
            <div className="legend">
              {[
                ["Jaringan", "38%"],
                ["Hardware", "27%"],
                ["Software", "22%"],
                ["Akses Akun", "13%"],
              ].map((x, i) => (
                <p key={x[0]}>
                  <i className={`c${i}`} />
                  {x[0]}
                  <strong>{x[1]}</strong>
                </p>
              ))}
            </div>
          </div>
        </Panel>
      </div>
      <Panel
        title="Tiket Terbaru"
        text="Daftar tiket yang memerlukan perhatian tim Helpdesk."
        action={
          <button className="link" onClick={() => go("all")}>
            Lihat Semua <Icon name="arrow" size={15} />
          </button>
        }
      >
        <TicketTable tickets={tickets.slice(0, 5)} mode="admin" view={view} />
      </Panel>
    </>
  );
}

const techs = [
  ["RM", "Rizky Maulana", "Software & Application", "4", "28"],
  ["DP", "Dimas Pratama", "Hardware Support", "5", "24"],
  ["SR", "Siti Rahma", "Account & Access", "2", "31"],
  ["TI", "Tim Infrastruktur", "Network & Infrastructure", "6", "22"],
];
function Technicians() {
  return (
    <>
      <Title
        kicker="Admin Helpdesk"
        title="Manajemen Teknisi"
        text="Pantau ketersediaan dan beban kerja seluruh teknisi Helpdesk."
        action={
          <Button>
            <Icon name="plus" size={17} /> Tambah Teknisi
          </Button>
        }
      />
      <div className="tech-grid">
        {techs.map((t, i) => (
          <div className="tech-card" key={t[1]}>
            <b>
              {t[0]}
              <i className={i === 3 ? "busy" : ""} />
            </b>
            <h3>{t[1]}</h3>
            <p>{t[2]}</p>
            <small>
              <i /> {i === 3 ? "Sedang bertugas" : "Tersedia"}
            </small>
            <div>
              <span>
                <strong>{t[3]}</strong>Tiket Aktif
              </span>
              <span>
                <strong>{t[4]}</strong>Selesai Bulan Ini
              </span>
            </div>
            <Button variant="secondary">
              Lihat Kinerja <Icon name="arrow" size={15} />
            </Button>
          </div>
        ))}
      </div>
    </>
  );
}
function Reports() {
  return (
    <>
      <Title
        kicker="Admin Helpdesk"
        title="Laporan & Analitik"
        text="Evaluasi performa layanan dan temukan peluang perbaikan proses."
        action={
          <Button>
            <Icon name="file" size={17} /> Unduh Laporan
          </Button>
        }
      />
      <div className="report-hero">
        <div>
          <span>RINGKASAN BULAN MEI</span>
          <h2>Kinerja Helpdesk meningkat 12,8%</h2>
          <p>Waktu respons rata-rata turun menjadi 18 menit dengan tingkat penyelesaian 94%.</p>
        </div>
        <b>
          94%<small>SLA tercapai</small>
        </b>
      </div>
      <div className="stats">
        <Stat label="Rata-rata Respons" value={18} icon="clock" tone="blue" foot="Menit" />
        <Stat
          label="Resolusi Hari Sama"
          value={76}
          icon="done"
          tone="green"
          foot="Persen dari tiket"
        />
        <Stat label="Kepuasan Pengguna" value={92} icon="users" tone="navy" foot="Skor kepuasan" />
        <Stat label="Tiket Tereskalasi" value={5} icon="chart" tone="orange" foot="Bulan ini" />
      </div>
      <div className="charts">
        <Panel title="Volume vs Penyelesaian" text="Perbandingan tren tiket masuk dan selesai.">
          <Trend />
        </Panel>
        <Panel title="Insight Utama" text="Rekomendasi berdasarkan data terbaru.">
          <div className="insights">
            <p>
              <b>01</b>
              <span>
                <strong>Jaringan paling sering dilaporkan</strong>Audit access point lantai 2–4
                direkomendasikan.
              </span>
            </p>
            <p>
              <b>02</b>
              <span>
                <strong>Waktu sibuk pukul 09.00–11.00</strong>Tambahkan petugas piket pada periode
                ini.
              </span>
            </p>
            <p>
              <b>03</b>
              <span>
                <strong>Resolusi akun paling cepat</strong>Rata-rata selesai dalam waktu 32 menit.
              </span>
            </p>
          </div>
        </Panel>
      </div>
    </>
  );
}

function TechHome({
  tickets,
  go,
  view,
}: {
  tickets: Ticket[];
  go: (p: string) => void;
  view: (t: Ticket) => void;
}) {
  const mine = tickets.filter((t) => ["Rizky Maulana", "Tim Infrastruktur"].includes(t.technician));
  return (
    <>
      <Title
        kicker="Senin, 18 Mei 2026"
        title="Selamat pagi, Rizky!"
        text="Berikut daftar pekerjaan dan progres penanganan tiket Anda hari ini."
        action={
          <Button onClick={() => go("assigned")}>
            <Icon name="ticket" size={17} /> Lihat Tiket Saya
          </Button>
        }
      />
      <div className="stats">
        <Stat
          label="Tiket Ditugaskan"
          value={mine.length}
          icon="ticket"
          tone="navy"
          foot="Total tanggung jawab"
        />
        <Stat
          label="Belum Dimulai"
          value={2}
          icon="clock"
          tone="blue"
          foot="Perlu ditindaklanjuti"
        />
        <Stat
          label="Sedang Ditangani"
          value={mine.filter((t) => t.status === "Sedang Diproses").length}
          icon="process"
          tone="orange"
          foot="Dalam pengerjaan"
        />
        <Stat label="Selesai Hari Ini" value={3} icon="done" tone="green" foot="Target 5 tiket" />
      </div>
      <div className="focus">
        <div>
          <span>PRIORITAS HARI INI</span>
          <h2>{tickets[0].title}</h2>
          <p>Prioritas tinggi · {tickets[0].location} · Dilaporkan oleh Hanny Umayah</p>
        </div>
        <Badge status={tickets[0].status} />
        <Button onClick={() => view(tickets[0])}>
          Lihat Penanganan <Icon name="arrow" size={17} />
        </Button>
      </div>
      <Panel title="Tiket yang Ditugaskan" text="Urut berdasarkan prioritas dan waktu penugasan.">
        <TicketTable tickets={mine} mode="tech" view={view} />
      </Panel>
    </>
  );
}

function Drawer({
  ticket,
  role,
  close,
  update,
}: {
  ticket: Ticket;
  role: Role;
  close: () => void;
  update: (t: Ticket, msg: string) => void;
}) {
  const [tech, setTech] = useState(ticket.technician),
    [note, setNote] = useState("");
  const save = (status: Status, msg: string) =>
    update(
      {
        ...ticket,
        status,
        technician: tech,
        updated: "Baru saja",
        notes: note ? [note, ...ticket.notes] : ticket.notes,
      },
      msg,
    );
  return (
    <div className="drawer-shade" onMouseDown={close}>
      <aside className="drawer" onMouseDown={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <small>Detail Tiket</small>
            <strong>{ticket.id}</strong>
          </div>
          <button onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="drawer-body">
          <div className="drawer-title">
            <Badge status={ticket.status} />
            <em className={`priority ${ticket.priority}`}>{ticket.priority}</em>
            <h2>{ticket.title}</h2>
            <p>
              Dibuat {ticket.date} · Diperbarui {ticket.updated}
            </p>
          </div>
          <div className="detail">
            <h3>Informasi Pemohon</h3>
            <div className="requester">
              <b>{ticket.requester[0]}</b>
              <span>
                <strong>{ticket.requester}</strong>
                <small>{ticket.department}</small>
              </span>
            </div>
          </div>
          <div className="detail">
            <h3>Detail Kendala</h3>
            <div className="meta">
              <div>
                <span>Kategori</span>
                <strong>{ticket.category}</strong>
              </div>
              <div>
                <span>Lokasi</span>
                <strong>{ticket.location}</strong>
              </div>
            </div>
            <div className="description">
              <span>Deskripsi</span>
              <p>{ticket.description}</p>
            </div>
            {ticket.attachment && (
              <div className="attachment">
                <Icon name="file" size={18} />
                <span>
                  <strong>{ticket.attachment}</strong>
                  <small>Lampiran pengguna</small>
                </span>
                <button>Lihat</button>
              </div>
            )}
          </div>
          {role === "employee" ? (
            <div className="detail">
              <h3>Progres Penanganan</h3>
              <Timeline status={ticket.status} />
            </div>
          ) : (
            <div className="detail">
              <h3>{role === "admin" ? "Penugasan & Status" : "Detail Penanganan"}</h3>
              {role === "admin" && (
                <Field label="Pilih Teknisi">
                  <select value={tech} onChange={(e) => setTech(e.target.value)}>
                    <option value="">Pilih teknisi</option>
                    {techs.map((t) => (
                      <option key={t[1]}>{t[1]}</option>
                    ))}
                  </select>
                </Field>
              )}
              <Field label={role === "admin" ? "Catatan Internal Petugas" : "Catatan Pemeriksaan"}>
                <textarea
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tambahkan hasil pemeriksaan atau tindak lanjut..."
                />
              </Field>
              <div className="drawer-actions">
                {role === "admin" ? (
                  <>
                    <Button
                      variant="secondary"
                      onClick={() => save("Sedang Diproses", "Status tiket berhasil diperbarui")}
                    >
                      Ubah ke Diproses
                    </Button>
                    <Button
                      disabled={!tech}
                      onClick={() => save("Ditugaskan", `Tiket ditugaskan kepada ${tech}`)}
                    >
                      Tugaskan Teknisi
                    </Button>
                  </>
                ) : ticket.status === "Sedang Diproses" ? (
                  <Button onClick={() => save("Selesai", "Tiket berhasil ditandai selesai")}>
                    <Icon name="check" size={17} /> Tandai Selesai
                  </Button>
                ) : ticket.status === "Selesai" ? (
                  <Button disabled>Tiket Telah Selesai</Button>
                ) : (
                  <Button
                    onClick={() => save("Sedang Diproses", "Penanganan tiket berhasil dimulai")}
                  >
                    <Icon name="process" size={17} /> Mulai Penanganan
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function Success({ id, close, track }: { id: string; close: () => void; track: () => void }) {
  return (
    <div className="modal-shade">
      <div className="success-modal">
        <button onClick={close}>
          <Icon name="close" />
        </button>
        <b>
          <Icon name="check" size={27} />
        </b>
        <span>PERMINTAAN BERHASIL DIKIRIM</span>
        <h2>Terima kasih, Hanny!</h2>
        <p>
          Tim Helpdesk telah menerima laporan Anda. Simpan nomor tiket berikut untuk memantau
          progres.
        </p>
        <div>
          <small>Nomor Tiket</small>
          <strong>{id}</strong>
        </div>
        <footer>
          <Button variant="secondary" onClick={close}>
            Kembali ke Dashboard
          </Button>
          <Button onClick={track}>Lacak Tiket</Button>
        </footer>
      </div>
    </div>
  );
}
function Toast({ text }: { text: string }) {
  return (
    <div className="toast">
      <b>
        <Icon name="check" size={15} />
      </b>
      <span>
        <strong>Tindakan berhasil</strong>
        <small>{text}</small>
      </span>
    </div>
  );
}

export default function App() {
  const [role, setRole] = useState<Role>("employee"),
    [page, setPage] = useState("dashboard"),
    [tickets, setTickets] = useState(seed),
    [selected, setSelected] = useState<Ticket | null>(null),
    [created, setCreated] = useState<string | null>(null),
    [tracked, setTracked] = useState<Ticket | null>(null),
    [toast, setToast] = useState(""),
    [side, setSide] = useState(false);
  const selectedLive = useMemo(
    () => tickets.find((t) => t.id === selected?.id) || selected,
    [tickets, selected],
  );
  const go = (p: string) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const switchRole = (r: Role) => {
    setRole(r);
    setPage("dashboard");
    setSelected(null);
  };
  const submit = (d: Partial<Ticket>) => {
    const id = `TI-2026-${String(143 + tickets.length - seed.length).padStart(4, "0")}`;
    const t = {
      ...d,
      id,
      date: "18 Mei 2026",
      updated: "Baru saja",
      notes: ["Permintaan telah diterima oleh Helpdesk."],
      technician: "",
      status: "Diterima",
      priority: "Sedang",
    } as Ticket;
    setTickets((x) => [t, ...x]);
    setCreated(id);
    setTracked(t);
  };
  const update = (t: Ticket, msg: string) => {
    setTickets((x) => x.map((v) => (v.id === t.id ? t : v)));
    setSelected(t);
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };
  let content: ReactNode;
  if (role === "employee")
    content =
      page === "create" ? (
        <Request submit={submit} />
      ) : page === "track" ? (
        <Track tickets={tickets} initial={tracked} />
      ) : page === "history" ? (
        <TicketList
          tickets={tickets.filter((t) => t.requester === "Hanny Umayah")}
          view={setSelected}
        />
      ) : (
        <DashboardUser tickets={tickets} go={go} view={setSelected} />
      );
  else if (role === "admin")
    content =
      page === "all" ? (
        <TicketList
          tickets={tickets}
          view={setSelected}
          mode="admin"
          title="Semua Tiket"
          text="Kelola seluruh permintaan bantuan yang masuk dari karyawan."
        />
      ) : page === "assignment" ? (
        <TicketList
          tickets={tickets}
          view={setSelected}
          mode="admin"
          title="Penugasan Tiket"
          text="Tinjau tiket baru dan distribusikan pekerjaan kepada teknisi yang tersedia."
          fixed={(t) => ["Diterima", "Ditugaskan"].includes(t.status)}
        />
      ) : page === "technicians" ? (
        <Technicians />
      ) : page === "reports" ? (
        <Reports />
      ) : (
        <AdminHome tickets={tickets} go={go} view={setSelected} />
      );
  else {
    const mine = tickets.filter((t) =>
      ["Rizky Maulana", "Tim Infrastruktur"].includes(t.technician),
    );
    content =
      page === "assigned" ? (
        <TicketList
          tickets={mine}
          view={setSelected}
          title="Tiket Ditugaskan"
          text="Kelola pekerjaan yang menjadi tanggung jawab Anda."
        />
      ) : page === "active" ? (
        <TicketList
          tickets={mine.filter((t) => t.status === "Sedang Diproses")}
          view={setSelected}
          title="Sedang Ditangani"
          text="Tiket yang sedang dalam proses pemeriksaan."
        />
      ) : page === "completed" ? (
        <TicketList
          tickets={mine.filter((t) => t.status === "Selesai")}
          view={setSelected}
          title="Riwayat Selesai"
          text="Tiket yang telah berhasil diselesaikan."
        />
      ) : (
        <TechHome tickets={tickets} go={go} view={setSelected} />
      );
  }
  return (
    <div>
      <Sidebar role={role} page={page} go={go} open={side} close={() => setSide(false)} />
      <div className="main">
        <Header role={role} switchRole={switchRole} menu={() => setSide(true)} />
        <main>{content}</main>
      </div>
      {selectedLive && (
        <Drawer ticket={selectedLive} role={role} close={() => setSelected(null)} update={update} />
      )}{" "}
      {created && (
        <Success
          id={created}
          close={() => {
            setCreated(null);
            go("dashboard");
          }}
          track={() => {
            setCreated(null);
            go("track");
          }}
        />
      )}
      {toast && <Toast text={toast} />}
    </div>
  );
}
