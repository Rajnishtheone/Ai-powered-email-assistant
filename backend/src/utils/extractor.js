export function extractContactInfo(text) {
  const result = {};
  // phone numbers (simple regex)
  const phoneMatch = text.match(/(\+?\d[\d ()-]{6,}\d)/g);
  if (phoneMatch) result.phone = phoneMatch[0];
  // alternate email
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
  if (emailMatch) result.email = emailMatch[0];
  return result;
}
