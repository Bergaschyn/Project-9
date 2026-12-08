import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Download, Github, Mail, MapPin, Phone, Send } from 'lucide-react';
import Reveal from '../components/Reveal';
import { api } from '../lib/api';
import { usePortfolio } from '../contexts/PortfolioContext';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const initialForm: FormState = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const { profile } = usePortfolio();
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) next.name = 'Nama minimal 2 karakter.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'Format email belum valid.';
    if (form.subject.trim().length < 3) next.subject = 'Subjek minimal 3 karakter.';
    if (form.message.trim().length < 10) next.message = 'Pesan minimal 10 karakter.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    if (status === 'sending' || !validate()) return;

    setStatus('sending');
    try {
      await api.post('/api/messages', form);
      setStatus('success');
      setForm(initialForm);
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Pesan gagal dikirim. Coba lagi.');
    }
  };

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const cards = [
    {
      icon: Mail,
      label: 'Email',
      value: profile?.email || 'Belum tersedia',
      href: profile?.email ? `mailto:${profile.email}` : null,
    },
    {
      icon: Phone,
      label: 'Telepon / WhatsApp',
      value: profile?.phone || 'Belum tersedia',
      href: profile?.phone ? `tel:${profile.phone.replace(/[^+\d]/g, '')}` : null,
    },
    {
      icon: MapPin,
      label: 'Lokasi',
      value: profile?.location || 'Belum tersedia',
      href: null,
    },
    {
      icon: Github,
      label: 'GitHub',
      value: profile?.github?.replace('https://', '') || 'Belum tersedia',
      href: profile?.github || null,
    },
  ];

  const fieldClass =
    'w-full rounded-xl border border-line bg-ink-2 px-4 py-3 text-sm text-fg outline-none transition-colors placeholder:text-muted/60 focus:border-accent/70';

  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tracking-[0.3em] text-accent">08</span>
            <span className="h-px w-8 bg-line" />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-muted">Kontak</span>
          </div>
          <h1 className="mt-5 max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight md:text-5xl">
            Mari terhubung dan berbagi peluang.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
            Punya proyek website, kebutuhan dukungan IT, atau tawaran magang? Kirim pesan — formulir
            ini tersimpan langsung dan akan saya balas melalui email.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            {cards.map((card, i) => (
              <Reveal key={card.label} delay={i * 0.06}>
                <div className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-accent/40">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
                    <card.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      {card.label}
                    </p>
                    {card.href ? (
                      <a
                        href={card.href}
                        target={card.href.startsWith('http') ? '_blank' : undefined}
                        rel="noreferrer"
                        className="mt-1 block truncate text-sm text-fg transition-colors hover:text-accent"
                      >
                        {card.value}
                      </a>
                    ) : (
                      <p className="mt-1 text-sm text-fg">{card.value}</p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}

            <Reveal delay={0.28}>
              <div className="rounded-2xl border border-line bg-panel p-5">
                <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-fg">
                  Unduh Curriculum Vitae
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Dua versi layout CV dalam format PDF, berisi ringkasan pendidikan, pengalaman
                  kerja, proyek, dan sertifikasi.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={profile?.cv_url || '/cv/bergas-cahyo-nuswantoro-cv.pdf'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5"
                  >
                    <Download className="h-4 w-4" />
                    Unduh CV
                  </a>
                  <a
                    href="/cv/bergas-cahyo-nuswantoro-cv-v2.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-fg transition-colors hover:border-accent/60"
                  >
                    <Download className="h-4 w-4" />
                    Versi Alternatif
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="rounded-2xl border border-line bg-panel p-6 md:p-8">
              {status === 'success' ? (
                <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal/12 text-teal">
                    <CheckCircle2 className="h-7 w-7" />
                  </span>
                  <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight">
                    Pesan berhasil dikirim
                  </h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
                    Terima kasih sudah menghubungi. Pesan Anda sudah tersimpan dan akan saya balas
                    melalui email secepatnya.
                  </p>
                  <button
                    onClick={() => setStatus('idle')}
                    className="mt-7 rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-fg transition-colors hover:border-accent/60"
                  >
                    Kirim pesan lain
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <h2 className="font-display text-xl font-semibold tracking-tight">Kirim pesan</h2>
                  <p className="mt-2 text-sm text-muted">Semua kolom wajib diisi.</p>

                  {status === 'error' && (
                    <p className="mt-5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent-2">
                      {errorMessage}
                    </p>
                  )}

                  <div className="mt-6 space-y-5">
                    <div>
                      <label
                        htmlFor="name"
                        className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
                      >
                        Nama lengkap
                      </label>
                      <input
                        id="name"
                        value={form.name}
                        onChange={(e) => update('name', e.target.value)}
                        placeholder="Nama Anda"
                        className={`${fieldClass} mt-2`}
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-accent-2">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
                      >
                        Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => update('email', e.target.value)}
                        placeholder="nama@email.com"
                        className={`${fieldClass} mt-2`}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-accent-2">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="subject"
                        className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
                      >
                        Subjek
                      </label>
                      <input
                        id="subject"
                        value={form.subject}
                        onChange={(e) => update('subject', e.target.value)}
                        placeholder="Contoh: Lowongan magang web developer"
                        className={`${fieldClass} mt-2`}
                      />
                      {errors.subject && (
                        <p className="mt-1.5 text-xs text-accent-2">{errors.subject}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
                      >
                        Pesan
                      </label>
                      <textarea
                        id="message"
                        rows={6}
                        value={form.message}
                        onChange={(e) => update('message', e.target.value)}
                        placeholder="Tuliskan kebutuhan atau tawaran Anda…"
                        className={`${fieldClass} mt-2 resize-y`}
                      />
                      {errors.message && (
                        <p className="mt-1.5 text-xs text-accent-2">{errors.message}</p>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {status === 'sending' ? 'Mengirim…' : 'Kirim pesan'}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
