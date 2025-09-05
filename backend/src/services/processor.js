import Sentiment from 'sentiment';
import { Configuration, OpenAIApi } from 'openai';
import { extractContactInfo } from '../utils/extractor.js';

const sentiment = new Sentiment();
const openai = process.env.OPENAI_API_KEY ? new OpenAIApi(new Configuration({ apiKey: process.env.OPENAI_API_KEY })) : null;

const SUPPORT_KEYWORDS = ['support','query','request','help','issue','urgent','immediate','billing','error','blocked','cannot','unable'];
const URGENT_KEYWORDS = ['urgent','immediate','asap','cannot access','blocked','critical','down','payment failed','billing error'];

export async function processEmailBatch(emails) {
  // emails: [{ sender, subject, body, sent_date }]
  const results = [];
  for (const e of emails) {
    const text = `${e.subject} \n\n ${e.body}`;
    const sentimentScore = sentiment.analyze(text);
    const sentimentLabel = sentimentScore.score > 0 ? 'positive' : sentimentScore.score < 0 ? 'negative' : 'neutral';

    const isSupport = SUPPORT_KEYWORDS.some(k => text.toLowerCase().includes(k));
    const isUrgent = URGENT_KEYWORDS.some(k => text.toLowerCase().includes(k));

    const extracted = extractContactInfo(text);

    let aiDraft = '';
    if (openai) {
      try {
        const prompt = buildPrompt(e, sentimentLabel, isUrgent, extracted);
        const completion = await openai.createChatCompletion({
          model: 'gpt-4o-mini',
          messages: [{ role: 'system', content: 'You are a helpful customer support assistant.' }, { role: 'user', content: prompt }],
          max_tokens: 400,
        });
        aiDraft = completion.data.choices[0].message.content.trim();
      } catch (err) {
        console.error('OpenAI error', err.message || err);
        aiDraft = fallbackDraft(e, sentimentLabel, isUrgent, extracted);
      }
    } else {
      aiDraft = fallbackDraft(e, sentimentLabel, isUrgent, extracted);
    }

    results.push({ ...e, is_support: isSupport, priority: isUrgent ? 'urgent' : 'normal', sentiment: sentimentLabel, sentiment_score: sentimentScore.score, extracted, ai_draft: aiDraft });
  }
  return results;
}

function buildPrompt(email, sentimentLabel, isUrgent, extracted) {
  return `Customer email (subject): ${email.subject}\nCustomer email (body): ${email.body}\n\nSentiment: ${sentimentLabel}\nPriority: ${isUrgent ? 'Urgent' : 'Normal'}\nExtracted contact info: ${JSON.stringify(extracted)}\n\nWrite a professional, empathetic reply. Keep it concise (2-3 short paragraphs). If urgent, apologize and include steps we will take immediately. Use the customer's name if present in the email.`;
}

function fallbackDraft(email, sentimentLabel, isUrgent, extracted) {
  const lines = [];
  if (sentimentLabel === 'negative') lines.push("We're sorry to hear you're having trouble.");
  else lines.push('Thanks for reaching out — happy to help!');
  lines.push('\n');
  lines.push(`We received your message about: "${email.subject}". ${isUrgent ? 'We will prioritize this and get back to you as soon as possible.' : 'We will review and respond shortly.'}`);
  if (extracted.phone) lines.push(`\nWe may call you at ${extracted.phone} if needed.`);
  lines.push('\n\nBest regards,\nSupport Team');
  return lines.join('\n');
}
