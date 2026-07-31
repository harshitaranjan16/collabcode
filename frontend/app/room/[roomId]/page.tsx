'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { BACKEND_URL, LANGUAGES } from '@/lib/constants';
import TerminalPanel from '@/components/TerminalPanel';

const CollabEditor = dynamic(
  () => import('@/components/CollabEditor'),
  {
    ssr: false,
    loading: () => (
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#0d0d0d'
      }}>
        <p style={{ color: '#9ca3af' }}>Loading editor...</p>
      </div>
    )
  }
);

interface Room {
  id: number;
  name: string;
  language: string;
  inviteCode: string;
  memberCount: number;
  lastCode: string | null;
}

interface ExecResult {
  stdout: string;
  stderr: string;
  compileOutput: string;
  status: string;
  time: number | null;
  memory: number | null;
}

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;

  const [room,        setRoom]        = useState<Room | null>(null);
  const [username,    setUsername]    = useState('');
  const [language,    setLanguage]    = useState('javascript');
  const [error,       setError]       = useState('');
  const [copied,      setCopied]      = useState(false);
  const [execResult,  setExecResult]  = useState<ExecResult | null>(null);
  const [execLoading, setExecLoading] = useState(false);

  const editorRef      = useRef<any>(null);
  const saveTimeoutRef = useRef<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const uname = localStorage.getItem('username') ?? 'Anonymous';
    setUsername(uname);

    fetch(BACKEND_URL + '/api/rooms/' + roomId, {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(r => {
        if (!r.ok) throw new Error('Room not found or access denied');
        return r.json();
      })
      .then(data => {
        setRoom(data);
        setLanguage(data.language);

        // Pre-fill editor with last saved code
        if (data.lastCode && data.lastCode.trim() !== '') {
          setTimeout(() => {
            if (editorRef.current) {
              editorRef.current.setValue(data.lastCode);
            }
          }, 800);
        }
      })
      .catch(err => setError(err.message));
  }, [roomId, router]);

  // Auto-save code 2 seconds after user stops typing
  const handleCodeChange = (newCode: string) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(async () => {
      const token = localStorage.getItem('token');
      try {
        await fetch(BACKEND_URL + '/api/rooms/' + roomId + '/save', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token
          },
          body: JSON.stringify({ code: newCode })
        });
      } catch {
        // Silent fail — auto-save is not critical
      }
    }, 2000);
  };

  const handleRun = async () => {
    setExecLoading(true);
    setExecResult(null);

    const code = editorRef.current?.getValue() || '';
    const lang = LANGUAGES.find(l => l.value === language);
    const languageId = lang?.judge0Id || 63;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(BACKEND_URL + '/api/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({ code, languageId, stdin: '' })
      });
      setExecResult(await res.json());
    } catch {
      setExecResult({
        stderr: 'Could not reach execution service. Is Spring Boot running?',
        stdout: '',
        compileOutput: '',
        status: 'Error',
        time: null,
        memory: null
      });
    } finally {
      setExecLoading(false);
    }
  };

  const copyInvite = () => {
    if (!room) return;
    navigator.clipboard.writeText(room.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (error) return (
    <div style={{
      minHeight: '100vh', background: '#0d0d0d',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <p style={{ color: '#f87171' }}>{error}</p>
    </div>
  );

  if (!room) return (
    <div style={{
      minHeight: '100vh', background: '#0d0d0d',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <p style={{ color: '#9ca3af' }}>Loading room...</p>
    </div>
  );

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#0d0d0d'
    }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        flexShrink: 0,
        background: '#111827',
        borderBottom: '1px solid #374151'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>

          <button
            onClick={() => router.push('/dashboard')}
            style={{
              color: '#9ca3af', background: 'none',
              border: 'none', cursor: 'pointer', fontSize: 13
            }}>
            ← Dashboard
          </button>

          <span style={{ color: '#fff', fontWeight: 600 }}>
            {room.name}
          </span>

          {/* Language dropdown */}
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            style={{
              background: '#1f2937', color: '#d1d5db',
              border: '1px solid #374151', borderRadius: 6,
              padding: '4px 10px', fontSize: 12,
              cursor: 'pointer', outline: 'none'
            }}>
            {LANGUAGES.map(l => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>

          <span style={{ fontSize: 11, color: '#6b7280' }}>
            {room.memberCount} member{room.memberCount !== 1 ? 's' : ''}
          </span>
        </div>

        <button
          onClick={copyInvite}
          style={{
            fontSize: 12, background: '#374151', color: '#d1d5db',
            border: 'none', padding: '6px 14px',
            borderRadius: 6, cursor: 'pointer'
          }}>
          {copied ? '✓ Copied!' : 'Copy Invite'}
        </button>
      </div>

      {/* ── Editor 65% + Terminal 35% ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>

        {/* Monaco Editor — top 65% */}
        <div style={{ flex: '0 0 65%', overflow: 'hidden' }}>
          <CollabEditor
            roomId={roomId}
            username={username}
            language={language}
            onEditorReady={(ed) => { editorRef.current = ed; }}
            onCodeChange={handleCodeChange}
          />
        </div>

        {/* Terminal Panel — bottom 35% */}
        <div style={{ flex: '0 0 35%', overflow: 'hidden' }}>
          <TerminalPanel
            result={execResult}
            loading={execLoading}
            onRun={handleRun}
            language={language}
          />
        </div>
      </div>
    </div>
  );
}