
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'https://qr-menus.ir/api/v1';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [cafeName, setCafeName] = useState('');
  const [message, setMessage] = useState(
    'سلام، من صاحب کافه هستم و می‌خواهم منوی QR برای کافه‌ام راه‌اندازی کنم. لطفاً با من تماس بگیرید.'
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const res = await fetch(`${API_BASE}/public/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          cafe_name: cafeName,
          message,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'خطا در ثبت درخواست');
      }

      setSuccess(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (success) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          background: '#0A0908',
          color: '#F5F1EC',
          fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'color-mix(in srgb, #10B981 15%, transparent)',
            marginBottom: 24,
          }}
        >
          <CheckCircle2 size={36} strokeWidth={2} style={{ color: '#10B981' }} />
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
          درخواست شما ثبت شد
        </h1>

        <p
          style={{
            fontSize: 14,
            color: '#A39A8E',
            maxWidth: 320,
            lineHeight: 1.8,
            marginBottom: 32,
          }}
        >
          تیم QRMenu در کمتر از ۲۴ ساعت با شما تماس می‌گیرد.
        </p>

        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 24px',
            borderRadius: 12,
            background: '#10B981',
            color: '#FFFFFF',
            textDecoration: 'none',
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          <ArrowRight size={16} />
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        background: '#0A0908',
        color: '#F5F1EC',
        fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
      }}
    >
      <div style={{ maxWidth: 440, width: '100%' }}>
        {/* لوگو */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 700,
              fontSize: 36,
              letterSpacing: '0.1em',
              color: '#F5F1EC',
              marginBottom: 8,
              direction: 'ltr',
            }}
          >
            QRMENU
          </div>
          <div
            style={{
              width: 40,
              height: 1,
              background: '#10B981',
              opacity: 0.5,
              margin: '0 auto',
            }}
          />
        </div>

        {/* عنوان */}
        <h1
          style={{
            fontSize: 20,
            fontWeight: 700,
            textAlign: 'center',
            lineHeight: 1.5,
            marginBottom: 8,
          }}
        >
          راه‌اندازی منوی QR کافه شما
        </h1>
        <p
          style={{
            fontSize: 13,
            color: '#A39A8E',
            textAlign: 'center',
            marginBottom: 32,
            lineHeight: 1.7,
          }}
        >
          فرم زیر را پر کنید، ما با شما تماس می‌گیریم
        </p>

        {/* فرم */}
        <form
          onSubmit={onSubmit}
          style={{
            background: '#151210',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 20,
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <Field label="نام و نام خانوادگی *">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="علی رضایی"
              required
              style={inputStyle}
            />
          </Field>

          <Field label="شماره تماس *">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09121234567"
              required
              dir="ltr"
              style={{ ...inputStyle, direction: 'ltr' }}
            />
          </Field>

          <Field label="نام کافه">
            <input
              type="text"
              value={cafeName}
              onChange={(e) => setCafeName(e.target.value)}
              placeholder="کافه ستاره"
              style={inputStyle}
            />
          </Field>

          <Field label="پیام (اختیاری)">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="توضیحات اضافه..."
              rows={3}
              style={{ ...inputStyle, resize: 'none', fontFamily: 'inherit' }}
            />
          </Field>

          {error && (
            <div
              style={{
                fontSize: 13,
                color: '#EF4444',
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 10,
                padding: '10px 14px',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            style={{
              width: '100%',
              height: 48,
              borderRadius: 12,
              background: '#10B981',
              color: '#FFFFFF',
              border: 'none',
              fontSize: 15,
              fontWeight: 700,
              fontFamily: 'inherit',
              cursor: saving ? 'wait' : 'pointer',
              opacity: saving ? 0.6 : 1,
              marginTop: 8,
            }}
          >
            {saving ? 'در حال ارسال...' : 'ارسال درخواست'}
          </button>
        </form>

        <div
          style={{
            fontSize: 11,
            color: '#7A7268',
            textAlign: 'center',
            marginTop: 24,
            letterSpacing: '0.05em',
          }}
        >
          qr-menus.ir
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 44,
  padding: '0 14px',
  borderRadius: 10,
  background: '#0A0908',
  border: '1px solid rgba(255,255,255,0.08)',
  color: '#F5F1EC',
  fontSize: 14,
  fontFamily: 'inherit',
  outline: 'none',
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        style={{
          display: 'block',
          fontSize: 12,
          fontWeight: 500,
          color: '#A39A8E',
          marginBottom: 6,
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}
