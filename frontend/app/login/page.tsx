'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BACKEND_URL } from '@/lib/constants';

export default function LoginPage() {
  const router = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(BACKEND_URL + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
if (!res.ok) throw new Error('Invalid email or password');

      const data = await res.json();

      // Store everything we need in localStorage
      localStorage.setItem('token',    data.token);
      localStorage.setItem('username', data.username);
      localStorage.setItem('userId',   String(data.userId));

      // Go to dashboard
      router.push('/dashboard');
    } catch (err: unknown) {
  if (err instanceof Error) {
    setError(err.message);
  } else {
    setError('Something went wrong');
  }
}finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:'100vh', background:'#0d0d0d',
      display:'flex', alignItems:'center', justifyContent:'center'
    }}>
      <div style={{
        background:'#111827', padding:32, borderRadius:12,
        width:'100%', maxWidth:400, border:'1px solid #374151'
      }}>
        {/* App title */}
        <h1 style={{
          color:'#fff', fontSize:24, fontWeight:700, marginBottom:8
        }}>
          CollabCode
        </h1>
        <p style={{ color:'#6b7280', fontSize:13, marginBottom:24 }}>
          Sign in to your account
        </p>

        {/* Error message */}
        {error && (
          <p style={{
            color:'#f87171',fontSize:13,
            marginBottom:12, padding:'8px 12px',
            background:'#450a0a', borderRadius:6
          }}>
            {error}
          </p>
        )}

        {/* Email input */}
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={{
            width:'100%', background:'#1f2937', color:'#fff',
            border:'1px solid #374151', borderRadius:6,
            padding:'10px 14px', fontSize:14,
            marginBottom:10, outline:'none', boxSizing:'border-box'
          }}
          />

        {/* Password input */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          style={{
            width:'100%', background:'#1f2937', color:'#fff',
            border:'1px solid #374151', borderRadius:6,
            padding:'10px 14px', fontSize:14,
            marginBottom:16, outline:'none', boxSizing:'border-box'
          }}
        />

        {/* Login button */}
        <button
        onClick={handleLogin}
          disabled={loading}
          style={{
            width:'100%',
            background: loading ? '#374151' : '#2563eb',
            color:'#fff', border:'none', borderRadius:6,
            padding:12, fontSize:14, fontWeight:600,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </div>
    </div>
  );
}