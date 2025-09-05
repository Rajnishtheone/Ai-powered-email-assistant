import React, { useEffect, useState } from 'react'
import Dashboard from './components/Dashboard'
import { fetchEmails } from './api'

export default function App(){
  const [emails, setEmails] = useState([]);

  useEffect(()=>{ load(); },[]);
  async function load(){ try{ const data = await fetchEmails(); setEmails(data); }catch(err){ console.error(err); } }

  return (
    <div style={{ padding: 20 }}>
      <h1>AI-Powered Email Assistant</h1>
      <Dashboard emails={emails} onReload={load} />
    </div>
  )
}
