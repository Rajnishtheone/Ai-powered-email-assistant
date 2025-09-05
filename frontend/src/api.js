import axios from 'axios';
const API = axios.create({ baseURL: 'http://localhost:4000/api' });
export async function fetchEmails() { const r = await API.get('/emails'); return r.data; }
export async function generateReply(id) { const r = await API.post(`/emails/${id}/generate`); return r.data; }
export async function updateEmail(id, body) { const r = await API.put(`/emails/${id}`, body); return r.data; }
export async function uploadEmails(emails) { const r = await API.post('/emails/upload', { emails }); return r.data; }
