function sanitizeText(text) {
  if (!text) return "";

  let cleaned = text.replace(/-\s*\n/g, '\n');

  cleaned = cleaned.replace(/[;|,]/g, ' ');

  const lines = cleaned
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  const processed = lines.map(line => {
    if (/@/.test(line)) return line;
    if (/https?:\/\//i.test(line)) return line;
    if (/www\./i.test(line)) return line;

    line = line.replace(/(\d)([A-Za-zÀ-ú])/g, '$1 $2');

    line = line.replace(/([A-Za-zÀ-ú])(\d)/g, '$1 $2');

    line = line.replace(/([a-z])([A-Z])/g, '$1 $2');

    line = line.replace(/:(\S)/g, ': $1');

    return line.trim();
  });

  cleaned = processed.join('\n');

  cleaned = cleaned.replace(/[ ]{2,}/g, ' ');

  cleaned = cleaned
    .replace(/\s+\n/g, '\n')
    .replace(/\n\s+/g, '\n')
    .trim();

  return cleaned;
}

function sanitizeName(name) {
  if (!name) return null;

  const prepositions = ['de', 'da', 'do', 'dos', 'das', 'e'];

  return name
    .trim()
    .split(/\s+/)
    .map(w => {
      if (prepositions.includes(w.toLowerCase())) {
        return w.toLowerCase();
      }
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join(' ');
}

function sanitizeEmail(email) {
  if (!email) return null;

  return email
    .trim()
    .toLowerCase()
    .replace(/(telefone|email|contato|celular).*/i, '')
    .trim();
}

function sanitizePhone(phone) {
  if (!phone) return null;

  const digits = phone.replace(/\D/g, '');

  if (digits.length >= 11) {
    const ddd = digits.slice(0, 2);
    const n9 = digits.slice(2, 7);
    const n4 = digits.slice(7, 11);
    return `(${ddd}) ${n9}-${n4}`;
  }

  if (digits.length >= 10) {
    const ddd = digits.slice(0, 2);
    const n4a = digits.slice(2, 6);
    const n4b = digits.slice(6, 10);
    return `(${ddd}) ${n4a}-${n4b}`;
  }

  return phone;
}

module.exports = {
  sanitizeText,
  sanitizeName,
  sanitizeEmail,
  sanitizePhone
};