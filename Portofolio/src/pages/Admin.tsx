import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Check,
  FolderGit2,
  GraduationCap,
  Inbox,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Settings2,
  Trash2,
  UserRound,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { usePortfolio } from '../contexts/PortfolioContext';
import type { Message } from '../lib/types';

type FieldType = 'text' | 'textarea' | 'number' | 'boolean' | 'lines' | 'select';

interface Field {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  full?: boolean;
  required?: boolean;
}

interface SectionConfig {
  key: string;
  label: string;
  endpoint: string;
  icon: LucideIcon;
  primary: string;
  columns: { key: string; label: string }[];
  fields: Field[];
}

const SECTIONS: SectionConfig[] = [
  {
    key: 'profile',
    label: 'Profil',
    endpoint: '/api/profile',
    icon: UserRound,
    primary: 'full_name',
    columns: [
      { key: 'full_name', label: 'Nama' },
      { key: 'roles', label: 'Peran' },
      { key: 'status_label', label: 'Status' },
    ],
    fields: [
      { key: 'full_name', label: 'Nama lengkap', type: 'text', required: true },
      { key: 'tagline', label: 'Tagline singkat', type: 'text' },
      { key: 'roles', label: 'Peran / Jabatan', type: 'text' },
      { key: 'status_label', label: 'Status ketersediaan', type: 'text' },
      { key: 'availability', label: 'Tersedia untuk peluang baru', type: 'boolean' },
      { key: 'location', label: 'Lokasi', type: 'text' },
      { key: 'phone', label: 'Telepon', type: 'text' },
      { key: 'email', label: 'Email', type: 'text' },
      { key: 'github', label: 'GitHub URL', type: 'text' },
      { key: 'linkedin', label: 'LinkedIn URL', type: 'text' },
      { key: 'cv_url', label: 'URL file CV', type: 'text' },
      { key: 'summary', label: 'Ringkasan profil', type: 'textarea', full: true },
      { key: 'strengths', label: 'Poin kekuatan (1 per baris)', type: 'lines', full: true },
      { key: 'focus_areas', label: 'Fokus bidang (1 per baris)', type: 'lines', full: true },
    ],
  },
  {
    key: 'skills',
    label: 'Keahlian',
    endpoint: '/api/skills',
    icon: Wrench,
    primary: 'name',
    columns: [
      { key: 'name', label: 'Keahlian' },
      { key: 'category', label: 'Kategori' },
      { key: 'note', label: 'Catatan' },
    ],
    fields: [
      {
        key: 'category',
        label: 'Kategori',
        type: 'select',
        options: ['technical', 'professional'],
        required: true,
      },
      { key: 'name', label: 'Nama keahlian', type: 'text', required: true },
      { key: 'level', label: 'Level (0-100)', type: 'number' },
      { key: 'note', label: 'Catatan', type: 'text' },
      { key: 'sort_order', label: 'Urutan', type: 'number' },
    ],
  },
  {
    key: 'experiences',
    label: 'Pengalaman',
    endpoint: '/api/experiences',
    icon: Briefcase,
    primary: 'company',
    columns: [
      { key: 'company', label: 'Perusahaan' },
      { key: 'role', label: 'Peran' },
      { key: 'start_date', label: 'Mulai' },
    ],
    fields: [
      { key: 'company', label: 'Nama perusahaan / sekolah', type: 'text', required: true },
      { key: 'role', label: 'Jabatan', type: 'text', required: true },
      { key: 'employment_type', label: 'Jenis kerja', type: 'text' },
      { key: 'location', label: 'Lokasi', type: 'text' },
      { key: 'start_date', label: 'Mulai', type: 'text' },
      { key: 'end_date', label: 'Selesai', type: 'text' },
      { key: 'is_current', label: 'Masih berjalan', type: 'boolean' },
      { key: 'summary', label: 'Ringkasan', type: 'textarea', full: true },
      { key: 'highlights', label: 'Poin kontribusi (1 per baris)', type: 'lines', full: true },
      { key: 'sort_order', label: 'Urutan', type: 'number' },
    ],
  },
  {
    key: 'projects',
    label: 'Proyek',
    endpoint: '/api/projects',
    icon: FolderGit2,
    primary: 'title',
    columns: [
      { key: 'title', label: 'Judul' },
      { key: 'category', label: 'Kategori' },
      { key: 'year', label: 'Tahun' },
    ],
    fields: [
      { key: 'title', label: 'Judul proyek', type: 'text', required: true },
      { key: 'slug', label: 'Slug URL', type: 'text', required: true },
      { key: 'subtitle', label: 'Deskripsi singkat', type: 'text' },
      { key: 'category', label: 'Kategori', type: 'text' },
      { key: 'client', label: 'Klien / Institusi', type: 'text' },
      { key: 'role', label: 'Peran', type: 'text' },
      { key: 'year', label: 'Tahun', type: 'text' },
      { key: 'description', label: 'Deskripsi lengkap', type: 'textarea', full: true },
      { key: 'tech', label: 'Teknologi (1 per baris)', type: 'lines', full: true },
      { key: 'features', label: 'Fitur (1 per baris)', type: 'lines', full: true },
      { key: 'image_url', label: 'URL gambar', type: 'text' },
      { key: 'demo_url', label: 'URL demo (Vercel)', type: 'text' },
      { key: 'repo_url', label: 'URL repository (GitHub)', type: 'text' },
      { key: 'featured', label: 'Tampilkan sebagai proyek pilihan', type: 'boolean' },
      { key: 'sort_order', label: 'Urutan', type: 'number' },
    ],
  },
  {
    key: 'education',
    label: 'Pendidikan',
    endpoint: '/api/education',
    icon: GraduationCap,
    primary: 'institution',
    columns: [
      { key: 'institution', label: 'Institusi' },
      { key: 'degree', label: 'Jenjang' },
      { key: 'end_date', label: 'Selesai' },
    ],
    fields: [
      { key: 'institution', label: 'Nama institusi', type: 'text', required: true },
      { key: 'degree', label: 'Jenjang / program studi', type: 'text', required: true },
      { key: 'major', label: 'Jurusan', type: 'text' },
      { key: 'start_date', label: 'Mulai', type: 'text' },
      { key: 'end_date', label: 'Selesai', type: 'text' },
      { key: 'is_current', label: 'Masih berjalan', type: 'boolean' },
      { key: 'description', label: 'Keterangan', type: 'textarea', full: true },
      { key: 'sort_order', label: 'Urutan', type: 'number' },
    ],
  },
  {
    key: 'organizations',
    label: 'Organisasi',
    endpoint: '/api/organizations',
    icon: Users,
    primary: 'name',
    columns: [
      { key: 'name', label: 'Organisasi' },
      { key: 'role', label: 'Peran' },
      { key: 'focus', label: 'Fokus' },
    ],
    fields: [
      { key: 'name', label: 'Nama kegiatan / organisasi', type: 'text', required: true },
      { key: 'role', label: 'Peran', type: 'text', required: true },
      { key: 'focus', label: 'Fokus', type: 'text' },
      { key: 'period', label: 'Periode', type: 'text' },
      { key: 'description', label: 'Keterangan', type: 'textarea', full: true },
      { key: 'sort_order', label: 'Urutan', type: 'number' },
    ],
  },
  {
    key: 'certifications',
    label: 'Sertifikasi',
    endpoint: '/api/certifications',
    icon: Award,
    primary: 'title',
    columns: [
      { key: 'title', label: 'Sertifikasi' },
      { key: 'issuer', label: 'Penerbit' },
      { key: 'issue_date', label: 'Tanggal' },
    ],
    fields: [
      { key: 'title', label: 'Nama sertifikasi', type: 'text', required: true },
      { key: 'issuer', label: 'Penerbit / instansi', type: 'text' },
      { key: 'issue_date', label: 'Tanggal terbit', type: 'text' },
      { key: 'credential_id', label: 'Nomor sertifikat', type: 'text' },
      { key: 'description', label: 'Keterangan', type: 'textarea', full: true },
      { key: 'sort_order', label: 'Urutan', type: 'number' },
    ],
  },
];

type FormValues = Record<string, unknown>;

function defaultForm(section: SectionConfig): FormValues {
  const values: FormValues = {};
  for (const field of section.fields) {
    if (field.type === 'boolean') values[field.key] = false;
    else if (field.type === 'number') values[field.key] = 0;
    else if (field.type === 'lines') values[field.key] = '';
    else values[field.key] = '';
  }
  return values;
}

export default function Admin() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-ink"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>;
  return user ? <AdminDashboard key={user.id} /> : <LoginScreen />;
}

function AdminDashboard() {
  const { user, signOut } = useAuth();
  const { refresh } = usePortfolio();

  const [tab, setTab] = useState('profile');
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadFailed,setLoadFailed]=useState(false);
  const requestId = useRef(0);
  const currentTab = useRef('profile');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [editing, setEditing] = useState<{ id?: number; values: FormValues } | null>(null);

  const section = SECTIONS.find((s) => s.key === tab) ?? SECTIONS[0];

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 2600);
  }, []);

  const loadRows = useCallback(async (key: string): Promise<boolean> => {
    const id = ++requestId.current;
    setLoading(true); setError(''); setLoadFailed(false);
    try {
      if (key === 'messages') {
        const data = await api.get<Message[]>('/api/messages');
        if (id === requestId.current) setMessages(data);
      } else {
        const config = SECTIONS.find(s => s.key === key) ?? SECTIONS[0];
        const data = config.key === 'profile'
          ? await api.get<Record<string,unknown> | null>(config.endpoint)
          : await api.get<Record<string,unknown>[]>(config.endpoint);
        if (id === requestId.current) setRows(Array.isArray(data) ? data : data ? [data] : []);
      }
      return id === requestId.current;
    } catch (err) {
      if (id === requestId.current) { setLoadFailed(true); setError(err instanceof Error ? err.message : 'Gagal memuat data'); }
      return false;
    } finally { if (id === requestId.current) setLoading(false); }
  }, []);

  useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => void loadRows(tab),0);
    return () => { window.clearTimeout(timer); requestId.current++; };
  }, [tab, user, loadRows]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    api.get<Message[]>('/api/messages').then(data => { if (active && currentTab.current !== 'messages') setMessages(data); }).catch(() => {});
    return () => { active = false; };
  }, [user]);

  const changeTab = (key:string) => {
    if (saving || key === tab) return;
    if (editing && !window.confirm('Buang perubahan yang belum disimpan?')) return;
    requestId.current++; currentTab.current = key;
    setEditing(null); setRows([]); setError(''); setLoading(true); setTab(key);
  };

  const openCreate = () => {
    setEditing({ values: defaultForm(section) });
    setError('');
  };

  const openEdit = (row: Record<string, unknown>) => {
    const values: FormValues = {};
    for (const field of section.fields) {
      const raw = row[field.key];
      values[field.key] =
        field.type === 'lines'
          ? Array.isArray(raw)
            ? raw.join('\n')
            : typeof raw === 'string' ? raw : ''
          : raw ?? (field.type === 'boolean' ? false : field.type === 'number' ? 0 : '');
    }
    setEditing({ id: row.id as number, values });
    setError('');
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing || saving) return;

    for (const field of section.fields) {
      if (field.required && !String(editing.values[field.key] ?? '').trim()) {
        setError(`Kolom "${field.label}" wajib diisi.`);
        return;
      }
    }

    setSaving(true);
    setError('');
    try {
      const payload = { ...editing.values };
      for (const field of section.fields) if (field.type === 'lines') payload[field.key] = String(payload[field.key] ?? '').split('\n').map(v=>v.trim()).filter(Boolean);
      if (section.key === 'profile') {
        await api.put('/api/profile', { id: editing.id ?? 1, ...payload });
      } else if (editing.id) {
        await api.put(section.endpoint, { id: editing.id, ...payload });
      } else {
        await api.post(section.endpoint, payload);
      }
      setEditing(null);
      const loaded = await loadRows(currentTab.current);
      const refreshed = await refresh();
      showToast(loaded && refreshed ? 'Perubahan berhasil disimpan' : 'Tersimpan, tetapi muat ulang data gagal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: Record<string, unknown>) => {
    if (saving || section.key === 'profile') return;
    const label = String(row[section.primary] ?? 'item ini');
    if (!window.confirm(`Hapus "${label}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setSaving(true);
    try {
      await api.del(section.endpoint, { id: row.id });
      const loaded = await loadRows(currentTab.current);
      const refreshed = await refresh();
      showToast(loaded && refreshed ? 'Data berhasil dihapus' : 'Terhapus, tetapi muat ulang data gagal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus data');
    } finally { setSaving(false); }
  };

  const toggleRead = async (message: Message) => {
    if (saving) return; setSaving(true);
    try {
      await api.put('/api/messages', { id: message.id, is_read: !message.is_read });
      await loadRows('messages');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui pesan');
    } finally { setSaving(false); }
  };

  const removeMessage = async (message: Message) => {
    if (saving || !window.confirm(`Hapus pesan dari ${message.name}?`)) return;
    setSaving(true);
    try {
      await api.del('/api/messages', { id: message.id });
      const loaded = await loadRows('messages');
      showToast(loaded ? 'Pesan dihapus' : 'Pesan dihapus, tetapi muat ulang gagal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus pesan');
    } finally { setSaving(false); }
  };

  if (!user) return null;

  const fieldClass =
    'w-full rounded-xl border border-line bg-ink-2 px-4 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-muted/60 focus:border-accent/70';

  return (
    <div className="min-h-screen bg-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel font-mono text-sm font-bold text-accent">
              BC
            </span>
            <div>
              <p className="font-display text-sm font-semibold tracking-tight">Panel Admin</p>
              <p className="font-mono text-[11px] text-muted">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-lg border border-line px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-accent/60 hover:text-fg"
            >
              Lihat situs
            </Link>
            <button
              onClick={() => void signOut().catch(err => setError(err instanceof Error ? err.message : 'Gagal keluar.'))}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-ink"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 md:px-8 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {SECTIONS.map((item) => (
              <button
                key={item.key}
                disabled={saving}
                onClick={() => changeTab(item.key)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm transition-colors ${
                  tab === item.key
                    ? 'border-accent/60 bg-accent/12 text-accent'
                    : 'border-line bg-panel text-muted hover:text-fg'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
            <button
              disabled={saving}
              onClick={() => changeTab('messages')}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm transition-colors ${
                tab === 'messages'
                  ? 'border-accent/60 bg-accent/12 text-accent'
                  : 'border-line bg-panel text-muted hover:text-fg'
              }`}
            >
              <Inbox className="h-4 w-4" />
              Pesan Masuk
              {messages.filter((m) => !m.is_read).length > 0 && (
                <span className="rounded-full bg-accent px-1.5 py-0.5 font-mono text-[10px] text-ink">
                  {messages.filter((m) => !m.is_read).length}
                </span>
              )}
            </button>
          </nav>
        </aside>

        <main className="min-w-0">
          {error && (
            <p className="mb-5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent-2">
              {error}
            </p>
          )}

          {loadFailed && <button disabled={loading || saving} onClick={() => void loadRows(tab)} className="mb-4 text-sm text-accent underline">Coba muat ulang data</button>}
          {tab === 'messages' ? (
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-semibold tracking-tight">Pesan Masuk</h1>
                  <p className="mt-1 text-sm text-muted">
                    Pesan yang dikirim melalui formulir kontak pada situs.
                  </p>
                </div>
                <button
                  disabled={saving || loading}
                  onClick={() => loadRows('messages')}
                  className="rounded-lg border border-line px-3.5 py-2 text-xs text-muted transition-colors hover:text-fg"
                >
                  Muat ulang
                </button>
              </div>

              <div className="mt-6 space-y-3">
                {messages.length === 0 && !loading && (
                  <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
                    Belum ada pesan masuk.
                  </p>
                )}
                {messages.map((message) => (
                  <article
                    key={message.id}
                    className={`rounded-2xl border p-5 ${
                      message.is_read ? 'border-line bg-panel' : 'border-accent/40 bg-accent/[0.06]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-base font-semibold tracking-tight text-fg">
                          {message.subject}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          {message.name} ·{' '}
                          <a href={`mailto:${message.email}`} className="text-accent hover:underline">
                            {message.email}
                          </a>
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-muted">
                        {new Date(message.created_at).toLocaleString('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
                      {message.message}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        disabled={saving || loading}
                        onClick={() => toggleRead(message)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:text-fg"
                      >
                        {message.is_read ? <X className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                        {message.is_read ? 'Tandai belum dibaca' : 'Tandai dibaca'}
                      </button>
                      <button
                        disabled={saving || loading}
                        onClick={() => removeMessage(message)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 px-3 py-1.5 text-xs text-accent-2 transition-colors hover:bg-accent/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : (
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-semibold tracking-tight">{section.label}</h1>
                  <p className="mt-1 text-sm text-muted">
                    {rows.length} data tersimpan di database — perubahan langsung tampil di situs.
                  </p>
                </div>
                <button
                  disabled={loading || saving || loadFailed}
                  onClick={() =>
                    section.key === 'profile' && rows[0] ? openEdit(rows[0]) : openCreate()
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-ink"
                >
                  <Plus className="h-4 w-4" />
                  {section.key === 'profile' ? 'Ubah Profil' : `Tambah ${section.label}`}
                </button>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-line">
                {loading ? (
                  <div className="flex items-center justify-center gap-3 bg-panel px-6 py-16 text-muted">
                    <Loader2 className="h-5 w-5 animate-spin text-accent" />
                    <span className="font-mono text-sm">Memuat…</span>
                  </div>
                ) : rows.length === 0 ? (
                  <p className="bg-panel px-6 py-12 text-center text-sm text-muted">
                    Belum ada data. Klik “Tambah {section.label}” untuk membuat entri pertama.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[620px] text-left text-sm">
                      <thead className="bg-ink-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                        <tr>
                          {section.columns.map((column) => (
                            <th key={column.key} className="px-4 py-3 font-medium">
                              {column.label}
                            </th>
                          ))}
                          <th className="px-4 py-3 text-right font-medium">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line bg-panel">
                        {rows.map((row) => (
                          <tr key={String(row.id)} className="transition-colors hover:bg-ink-2/60">
                            {section.columns.map((column) => (
                              <td key={column.key} className="px-4 py-3 text-muted">
                                {formatCell(row[column.key])}
                              </td>
                            ))}
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                <button
                                  disabled={saving || loadFailed}
                                  onClick={() => openEdit(row)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs text-muted transition-colors hover:border-accent/60 hover:text-fg"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Ubah
                                </button>
                                {section.key !== 'profile' && <button
                                  disabled={saving || loadFailed}
                                  onClick={() => remove(row)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 px-2.5 py-1.5 text-xs text-accent-2 transition-colors hover:bg-accent/10"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Hapus
                                </button>}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={save}
            className="my-8 w-full max-w-2xl rounded-2xl border border-line bg-panel shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                {editing.id ? 'Ubah' : 'Tambah'} {section.label}
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditing(null)}
                className="rounded-lg border border-line p-1.5 text-muted transition-colors hover:text-fg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && <p role="alert" className="px-6 pt-4 text-sm text-accent-2">{error}</p>}
            <fieldset disabled={saving} className="grid gap-5 px-6 py-6 sm:grid-cols-2">
              {section.fields.map((field) => (
                <div key={field.key} className={field.full ? 'sm:col-span-2' : ''}>
                  <label
                    htmlFor={`f-${field.key}`}
                    className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                  >
                    {field.label}
                    {field.required && <span className="text-accent"> *</span>}
                  </label>

                  {field.type === 'textarea' || field.type === 'lines' ? (
                    <textarea
                      id={`f-${field.key}`}
                      rows={field.type === 'lines' ? 5 : 4}
                      className={`${fieldClass} mt-2 resize-y`}
                      value={String(editing.values[field.key] ?? '')}
                      placeholder={field.type === 'lines' ? 'Satu item per baris' : ''}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev
                            ? {
                                ...prev,
                                values: {
                                  ...prev.values,
                                  [field.key]: e.target.value,
                                },
                              }
                            : prev
                        )
                      }
                    />
                  ) : field.type === 'boolean' ? (
                    <label className="mt-3 flex items-center gap-2.5 text-sm text-muted">
                      <input
                        id={`f-${field.key}`}
                        type="checkbox"
                        checked={Boolean(editing.values[field.key])}
                        onChange={(e) =>
                          setEditing((prev) =>
                            prev
                              ? { ...prev, values: { ...prev.values, [field.key]: e.target.checked } }
                              : prev
                          )
                        }
                        className="h-4 w-4 accent-[#ff6a3d]"
                      />
                      {field.label}
                    </label>
                  ) : field.type === 'select' ? (
                    <select
                      id={`f-${field.key}`}
                      className={`${fieldClass} mt-2`}
                      value={String(editing.values[field.key] ?? '')}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev ? { ...prev, values: { ...prev.values, [field.key]: e.target.value } } : prev
                        )
                      }
                    >
                      <option value="">— pilih —</option>
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={`f-${field.key}`}
                      type={field.type === 'number' ? 'number' : 'text'}
                      className={`${fieldClass} mt-2`}
                      value={String(editing.values[field.key] ?? '')}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev
                            ? {
                                ...prev,
                                values: {
                                  ...prev.values,
                                  [field.key]:
                                    field.type === 'number'
                                      ? Number(e.target.value) || 0
                                      : e.target.value,
                                },
                              }
                            : prev
                        )
                      }
                    />
                  )}
                </div>
              ))}
            </fieldset>

            <div className="flex items-center justify-end gap-3 border-t border-line px-6 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditing(null)}
                className="rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:text-fg"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving || loading}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-ink disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-teal/40 bg-panel px-4 py-3 text-sm text-teal shadow-xl">
          <Check className="h-4 w-4" />
          {toast}
        </div>
      )}
    </div>
  );
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
  if (Array.isArray(value)) return `${value.length} item`;
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function LoginScreen() {
  const {login,error:sessionError,retry}=useAuth();
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState(()=>new URLSearchParams(window.location.search).has('authError')?'Login Google gagal atau tidak tersedia. Gunakan akun admin yang diizinkan.':'');
  const [googleEnabled,setGoogleEnabled]=useState(false);
  const [configError,setConfigError]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    let active=true;
    api.get<{googleEnabled:boolean}>('/api/auth/config').then(v=>{if(active)setGoogleEnabled(v.googleEnabled);}).catch(()=>{if(active)setConfigError('Konfigurasi Google tidak dapat dimuat.');});
    return()=>{active=false;};
  },[]);
  const submit=async(event:FormEvent)=>{
    event.preventDefault();if(busy)return;setError('');setBusy(true);
    try{await login(email.trim(),password);}catch(err){setError(err instanceof Error?err.message:'Gagal masuk.');}finally{setBusy(false);}
  };
  return <div className="flex min-h-screen items-center justify-center bg-ink px-5 py-16">
    <div className="relative w-full max-w-md">
      <div className="mb-8 text-center"><h1 className="font-display text-2xl font-bold">Panel Admin Portofolio</h1><p className="mt-2 text-sm text-muted">Khusus administrator yang sudah terdaftar.</p></div>
      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-line bg-panel p-6 shadow-2xl">
        {(error||sessionError)&&<p role="alert" className="text-sm text-accent-2">{error||sessionError}</p>}
        {sessionError&&<button type="button" onClick={()=>void retry()} className="text-sm text-accent">Coba periksa sesi lagi</button>}
        <label className="block text-sm text-muted">Email<input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-line bg-ink-2 px-4 py-3 text-fg"/></label>
        <label className="block text-sm text-muted">Password<input required type="password" autoComplete="current-password" minLength={12} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-line bg-ink-2 px-4 py-3 text-fg"/></label>
        <button disabled={busy} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-semibold text-ink disabled:opacity-60">{busy&&<Loader2 className="h-4 w-4 animate-spin"/>}Masuk</button>
        {googleEnabled&&<a href="/api/auth/google/start" className="flex items-center justify-center gap-2 rounded-xl border border-line px-5 py-3 text-sm text-fg"><Settings2 className="h-4 w-4"/>Masuk dengan Google</a>}
        {configError&&<p className="text-xs text-muted">{configError}</p>}
      </form>
      <Link to="/" className="mt-6 block text-center text-sm text-muted hover:text-accent">Kembali ke situs</Link>
    </div>
  </div>;
}
