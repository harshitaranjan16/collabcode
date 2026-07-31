'use client';

interface Result {
  stdout: string;
  stderr: string;
  compileOutput: string;
  status: string;
  time: number | null;
  memory: number | null;
}

interface Props {
  result: Result | null;
  loading: boolean;
  onRun: () => void;
  language: string;
}

export default function TerminalPanel({
  result, loading, onRun, language
}: Props) {
  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: '#0d0d0d',
      borderTop: '1px solid #333'
    }}>

      {/* Header with Run button */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 14px',
        background: '#1a1a1a',
        borderBottom: '1px solid #333'
      }}>
        <span style={{
          color: '#9ca3af',
          fontSize: 12,
          fontFamily: 'monospace'
        }}>
          Terminal — {language}
        </span>
        <button
          onClick={onRun}
          disabled={loading}
          style={{
            background: loading ? '#374151' : '#16a34a',
            color: '#fff',
            border: 'none',
            borderRadius: 5,
            padding: '5px 18px',
            fontSize: 12,
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}>
          {loading ? '⏳ Running...' : '▶  Run'}
        </button>
      </div>

      {/* Output area */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '12px 14px',
        fontFamily: 'Courier New, monospace',
        fontSize: 12
      }}>

        {!result && !loading && (
          <p style={{ color: '#4b5563' }}>
            Click ▶ Run to execute your code...
          </p>
        )}

        {loading && (
          <p style={{ color: '#9ca3af' }}>
            Executing code...
          </p>
        )}

        {result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

            {/* Status badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '2px 10px',
                borderRadius: 4,
                background: result.status === 'Accepted' ? '#14532d' : '#450a0a',
                color: result.status === 'Accepted' ? '#4ade80' : '#f87171'
              }}>
                {result.status}
              </span>
              {result.time != null && (
                <span style={{ color: '#6b7280', fontSize: 11 }}>
                  ⏱ {result.time}s
                </span>
              )}
              {result.memory != null && (
                <span style={{ color: '#6b7280', fontSize: 11 }}>
                  💾 {result.memory} KB
                </span>
              )}
            </div>

            {/* stdout — white */}
            {result.stdout && (
              <div>
                <p style={{
                  color: '#4b5563', fontSize: 10,
                  marginBottom: 4, textTransform: 'uppercase',
                  letterSpacing: '.05em'
                }}>Output</p>
                <pre style={{
                  color: '#d4d4d4', whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word', lineHeight: 1.6, margin: 0
                }}>{result.stdout}</pre>
              </div>
            )}

            {/* stderr — red */}
            {result.stderr && (
              <div>
                <p style={{
                  color: '#4b5563', fontSize: 10,
                  marginBottom: 4, textTransform: 'uppercase',
                  letterSpacing: '.05em'
                }}>Stderr</p>
                <pre style={{
                  color: '#f87171', whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word', lineHeight: 1.6, margin: 0
                }}>{result.stderr}</pre>
              </div>
            )}

            {/* compile output — orange */}
            {result.compileOutput && (
              <div>
                <p style={{
                  color: '#4b5563', fontSize: 10,
                  marginBottom: 4, textTransform: 'uppercase',
                  letterSpacing: '.05em'
                }}>Compile Error</p>
                <pre style={{
                  color: '#fb923c', whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word', lineHeight: 1.6, margin: 0
                }}>{result.compileOutput}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}