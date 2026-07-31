'use client';
import Editor, { OnMount } from '@monaco-editor/react';
import { useCollabEditor } from '@/lib/useCollabEditor';

interface Props {
  roomId:          string;
  username:        string;
  language:        string;
  onEditorReady?:  (editor: unknown) => void;
  onCodeChange?:   (code: string) => void;
}

export default function CollabEditor({
  roomId,
  username,
  language,
  onEditorReady,
  onCodeChange,
}: Props) {
  const { bindEditor, isConnected, onlineUsers } = useCollabEditor({
    roomId,
    username,
  });

  const handleMount: OnMount = (editorInstance) => {
    // Connect Monaco to Yjs for real-time sync
    bindEditor(editorInstance);

    // Tell the parent page when editor is ready
    // (used to read code when Run is clicked)
    if (onEditorReady) {
      onEditorReady(editorInstance);
    }

    // Tell the parent page whenever code changes
    // (used for auto-save)
    editorInstance.onDidChangeModelContent(() => {
      if (onCodeChange) {
        onCodeChange(editorInstance.getValue());
      }
    });
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}>

      {/* Status bar — connection dot + online users */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 16px',
        background: '#1a1a2e',
        borderBottom: '1px solid #333'
      }}>

        {/* Connection status */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8
        }}>
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: isConnected ? '#4ade80' : '#f87171'
          }} />
          <span style={{ fontSize: 12, color: '#9ca3af' }}>
            {isConnected ? 'Connected' : 'Connecting...'}
          </span>
        </div>

        {/* Online users */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6
        }}>
          <span style={{ fontSize: 11, color: '#6b7280' }}>
            Online:
          </span>
          {onlineUsers.map((user, i) => (
            <span key={i} style={{
              fontSize: 11,
              background: '#2563eb',
              color: '#fff',
              padding: '2px 8px',
              borderRadius: 12
            }}>
              {user}
            </span>
          ))}
        </div>
      </div>

      {/* Monaco Editor */}
      <div style={{ flex: 1 }}>
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          onMount={handleMount}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            automaticLayout: true,
            tabSize: 2,
            cursorBlinking: 'smooth',
          }}
        />
      </div>
    </div>
  );
}