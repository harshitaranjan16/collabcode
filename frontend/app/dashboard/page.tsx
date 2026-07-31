'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BACKEND_URL } from '@/lib/constants';

interface Room {
  id: number;
  name: string;
  language: string;
  memberCount: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [rooms,      setRooms]      = useState<Room[]>([]);
  const [newName,    setNewName]    = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading,    setLoading]    = useState(false);

  // Helper to get token from localStorage
  const getToken = () => localStorage.getItem('token') || '';
  // Fetch all rooms this user belongs to
  const fetchRooms = async () => {
    const res = await fetch(BACKEND_URL + '/api/rooms', {
      headers: { Authorization: 'Bearer ' + getToken() }
    });
    if (res.ok) {
      setRooms(await res.json());
    } else {
      // Token expired or invalid — send to login
      router.push('/login');
    }
  };

  useEffect(() => {
  const loadRooms = async () => {
    if (!localStorage.getItem('token')) {
      router.push('/login');
      return;
    }

    const res = await fetch(BACKEND_URL + '/api/rooms', {
      headers: {
        Authorization: 'Bearer ' + getToken()
      }
    });

    if (res.ok) {
      setRooms(await res.json());
    } else {
      router.push('/login');
    }
  };

  loadRooms();
}, [router]);
   const createRoom = async () => {
    if (!newName.trim()) return;
    setLoading(true);
    const res = await fetch(BACKEND_URL + '/api/rooms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + getToken()
      },
      body: JSON.stringify({ name: newName, language: 'javascript' }),
    });
    if (res.ok) {
      setNewName('');
      fetchRooms();  // refresh the list
    }
    setLoading(false);
  };
  const joinRoom = async () => {
    if (!inviteCode.trim()) return;
    const res = await fetch(BACKEND_URL + '/api/rooms/join', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + getToken()
      },
      body: JSON.stringify({ inviteCode }),
    });
    if (res.ok) {
      setInviteCode('');
      fetchRooms();  // refresh the list
    }
  };

  const logout = () => {
    localStorage.clear();
    router.push('/login');
  };

  return (
    <div style={{
      minHeight:'100vh', background:'#0d0d0d',
      color:'#fff', padding:32
    }}>
      <div style={{ maxWidth:720, margin:'0 auto' }}>

        {/* ── Header ── */}
        <div style={{
          display:'flex', justifyContent:'space-between',
          alignItems:'center', marginBottom:32
        }}>
          <h1 style={{ fontSize:28, fontWeight:700 }}>Dashboard</h1>
          <button onClick={logout} style={{
            fontSize:12, color:'#9ca3af', background:'none',
            border:'1px solid #374151', borderRadius:6,
            padding:'6px 14px', cursor:'pointer'
          }}>
            Logout
          </button>
          </div>

        {/* ── Create + Join row ── */}
        <div style={{
          display:'grid', gridTemplateColumns:'1fr 1fr',
          gap:16, marginBottom:32
        }}>
          {/* Create Room */}
          <div style={{
            background:'#111827', padding:20,
            borderRadius:10, border:'1px solid #374151'
          }}>
            <p style={{ fontWeight:600, marginBottom:12 }}>
              Create Room
            </p>
            <input
              placeholder="Room name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && createRoom()}
              style={{
                width:'100%', background:'#1f2937', color:'#fff',
                border:'1px solid #374151', borderRadius:6,
                padding:'8px 12px', fontSize:13,
                marginBottom:10, outline:'none', boxSizing:'border-box'
              }}
            />
            <button onClick={createRoom} disabled={loading} style={{
              width:'100%', background:'#2563eb', color:'#fff',
              border:'none', borderRadius:6, padding:9,
              fontSize:13, fontWeight:600, cursor:'pointer'
            }}>
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>

          {/* Join Room */}
          <div style={{
            background:'#111827', padding:20,
            borderRadius:10, border:'1px solid #374151'
          }}>
            <p style={{ fontWeight:600, marginBottom:12 }}>
              Join Room
            </p>
            <input
              placeholder="Paste invite code"
              value={inviteCode}
              onChange={e => setInviteCode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && joinRoom()}
              style={{
                width:'100%', background:'#1f2937', color:'#fff',
                border:'1px solid #374151', borderRadius:6,
                padding:'8px 12px', fontSize:13,
                marginBottom:10, outline:'none', boxSizing:'border-box'
              }}
            />
            <button onClick={joinRoom} style={{
              width:'100%', background:'#059669', color:'#fff',
              border:'none', borderRadius:6, padding:9,
              fontSize:13, fontWeight:600, cursor:'pointer'
            }}>
              Join
            </button>
          </div>
        </div>

        {/* ── Room list ── */}
        <p style={{ fontSize:17, fontWeight:600, marginBottom:14 }}>
          My Rooms
        </p>

        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {rooms.map(room => (
            <div key={room.id} style={{
              background:'#111827', padding:'14px 18px',
              borderRadius:10, border:'1px solid #374151',
              display:'flex', alignItems:'center',
              justifyContent:'space-between'
            }}>
              <div>
                <p style={{ fontWeight:600, marginBottom:3 }}>
                  {room.name}
                </p>
                <p style={{ fontSize:12, color:'#9ca3af' }}>
                  {room.language} · {room.memberCount} member
                  {room.memberCount !== 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={() => router.push('/room/' + room.id)}
                style={{
                  background:'#2563eb', color:'#fff',
                  border:'none', borderRadius:6,
                  padding:'8px 18px', fontSize:13,
                  cursor:'pointer', fontWeight:600
                }}>
                Open
              </button>
            </div>
          ))}
          {/* Empty state */}
          {rooms.length === 0 && (
            <p style={{
              color:'#6b7280', textAlign:'center', padding:'32px 0'
            }}>
              No rooms yet. Create one above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
              