import React, { useState } from 'react'
import { generateReply, updateEmail } from '../api'

export default function EmailCard({ email, onReload }){
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(email.ai_draft || '');
  const [loading, setLoading] = useState(false);

  async function onGenerate(){
    setLoading(true);
    await generateReply(email.id);
    setLoading(false);
    onReload();
  }
  async function onSave(){
    await updateEmail(email.id, { ai_draft: draft });
    setEditing(false);
    onReload();
  }
  async function markResolved(){
    await updateEmail(email.id, { resolved: true });
    onReload();
  }

  return (
    <div style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8, background: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <strong>{email.subject}</strong>
          <div style={{ fontSize: 12 }}>{email.sender} • {new Date(email.sent_date).toLocaleString()}</div>
        </div>
        <div>
          <span style={{ padding: '4px 8px', background: email.priority==='urgent' ? '#ffdede' : '#e8f7ff', borderRadius: 6 }}>{email.priority}</span>
        </div>
      </div>
      <p style={{ whiteSpace: 'pre-wrap' }}>{email.body}</p>
      <div style={{ fontSize: 13 }}>
        <strong>Sentiment:</strong> {email.sentiment} • <strong>Extracted:</strong> {JSON.stringify(email.extracted)}
      </div>

      <div style={{ marginTop: 8 }}>
        {editing ? (
          <div>
            <textarea value={draft} onChange={e=>setDraft(e.target.value)} style={{ width: '100%', minHeight: 120 }} />
            <div style={{ marginTop:8 }}>
              <button onClick={onSave}>Save Draft</button>
              <button onClick={()=>setEditing(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ whiteSpace: 'pre-wrap', background: '#f7f7f7', padding: 8, borderRadius: 6 }}>{email.ai_draft}</div>
            <div style={{ marginTop:8 }}>
              <button onClick={()=>setEditing(true)}>Edit</button>
              <button onClick={onGenerate} disabled={loading}>{loading ? 'Generating...' : 'Regenerate'}</button>
              <button onClick={markResolved}>Mark Resolved</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
