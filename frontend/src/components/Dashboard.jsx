import React from 'react'
import EmailCard from './EmailCard'

export default function Dashboard({ emails = [], onReload }){
  return (
    <div>
      <h2>Inbox ({emails.length})</h2>
      <div style={{ display: 'grid', gap: 12 }}>
        {emails.map(e => <EmailCard key={e.id} email={e} onReload={onReload} />)}
      </div>
    </div>
  )
}
