import { useEffect, useRef, useState } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { MonacoBinding } from 'y-monaco';
import { editor } from 'monaco-editor';
import { COLLAB_SERVICE_URL } from './constants';

interface Props {
  roomId: string;
  username: string;
}

export function useCollabEditor({ roomId, username }: Props) {
  // Refs persist across re-renders without causing re-renders
  const ydocRef     = useRef<Y.Doc | null>(null);
  const providerRef = useRef<WebsocketProvider | null>(null);
  const bindingRef  = useRef<MonacoBinding | null>(null);

  // State — these DO cause re-renders when they change
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  // This function is called when Monaco editor finishes loading
  // It connects Monaco's text to the Yjs shared document
  function bindEditor(editorInstance: editor.IStandaloneCodeEditor) {
    if (!ydocRef.current || !providerRef.current) return;

    // Get the shared text object from the Yjs document
    // All users in the same room share this exact Y.Text object
    const yText = ydocRef.current.getText('monaco');
    const model = editorInstance.getModel();
    if (!model) return;

    // Destroy any previous binding to avoid memory leaks
    if (bindingRef.current) bindingRef.current.destroy();

    // MonacoBinding = the glue between Monaco and Yjs
    // When anyone types, Monaco tells Yjs, Yjs tells everyone else
    bindingRef.current = new MonacoBinding(
      yText,
      model,
      new Set([editorInstance]),
      providerRef.current.awareness  // for cursor tracking
    );
  }

  useEffect(() => {
    // Create a new Yjs document for this room session
    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    // Connect to the collab-service using the room ID
    // All users connecting with the same room ID share the same document
    const provider = new WebsocketProvider(
      COLLAB_SERVICE_URL,
      'room-' + roomId,  // e.g. "room-1", "room-2"
      ydoc
    );
    providerRef.current = provider;

    // Set this user's info for the live cursor/presence feature
    const color = '#' + Math.floor(Math.random() * 0xFFFFFF)
                        .toString(16).padStart(6, '0');
    provider.awareness.setLocalStateField('user', {
      name: username,
      color: color,
    });

    // Update connection status dot (green/red)
    provider.on('status', ({ status }: { status: string }) => {
      setIsConnected(status === 'connected');
    });
    // Update the online users list in the header
    provider.awareness.on('change', () => {
      const users: string[] = [];
      provider.awareness.getStates().forEach((state) => {
  if (state.user?.name) {
    users.push(state.user.name);
  }
});
      setOnlineUsers(users);
    });

    // Cleanup when user leaves the room
    // Without this you get memory leaks and stale connections
    return () => {
      bindingRef.current?.destroy();
      provider.destroy();
      ydoc.destroy();
    };
  }, [roomId, username]);
  return { bindEditor, isConnected, onlineUsers };
}