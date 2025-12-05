function extractEmail(text) {
  let cleanText = text.replace(/(\d{4}[-]?\d{4})([a-z])/gi, '$1 $2');

  const regex = /\b([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})\b/gi;
  const matches = cleanText.match(regex);

  if (!matches) return null;

  for (const email of matches) {
    const clean = email.toLowerCase().trim();

    if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)) {
      const finalEmail = clean.replace(/^[^a-z0-9]+/, '');

      if (finalEmail.length > 5 && finalEmail.includes('@')) {
        return finalEmail;
      }
    }
  }

  return null;
}

function extractPhone(text) {
  const regex = /\(?\s*(\d{2})\s*\)?\s*(\d{4,5})[-\s]?(\d{4})/g;

  let match;
  while ((match = regex.exec(text)) !== null) {
    const ddd = match[1];
    const part1 = match[2];
    const part2 = match[3];

    const dddNum = parseInt(ddd);
    if (dddNum < 11 || dddNum > 99) continue;

    if (part1.length === 5) {
      return `(${ddd}) ${part1}-${part2}`;
    } else if (part1.length === 4) {
      return `(${ddd}) ${part1}-${part2}`;
    }
  }

  return null;
}

function extractName(text) {
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean);

  const blacklist = new Set([
    'javascript', 'java', 'script', 'typescript', 'type',
    'python', 'react', 'node', 'angular', 'vue',
    'html', 'css', 'sql', 'php', 'ruby', 'go', 'rust',
    'mongodb', 'postgresql', 'mysql', 'redis',
    'docker', 'kubernetes', 'aws', 'azure', 'gcp',
    'git', 'github', 'gitlab', 'bitbucket',
    'desenvolvimento', 'programação', 'design',
    'android', 'ios', 'mobile', 'web', 'desktop',
    'frontend', 'backend', 'fullstack', 'full', 'stack',
    'devops', 'cloud', 'database', 'api', 'rest',
    'agile', 'scrum', 'kanban',
    'tailwind', 'bootstrap', 'sass', 'less',
    'webpack', 'vite', 'babel', 'eslint',
    'jest', 'cypress', 'selenium',
    'resumo', 'objetivo', 'experiência', 'formação',
    'habilidades', 'competências', 'certificações',
    'idiomas', 'contato', 'principais', 'perfil',
    'educação', 'escolaridade', 'qualificações',
    'email', 'telefone', 'celular', 'whatsapp',
    'linkedin', 'github', 'instagram', 'facebook', 'twitter',
    'desenvolvedor', 'desenvolvedora', 'developer',
    'engenheiro', 'engenheira', 'engineer',
    'programador', 'programadora', 'programmer',
    'analista', 'analyst', 'gerente', 'manager',
    'assistente', 'auxiliar', 'coordenador',
    'estagiário', 'trainee', 'intern',
    'junior', 'pleno', 'senior', 'jr', 'sr',
    'universidade', 'faculdade', 'colégio', 'escola',
    'instituto', 'centro', 'acadêmica', 'academy'
  ]);

  for (const line of lines.slice(0, 20)) {
    const clean = line.replace(/\s+/g, ' ').trim();

    if (clean.length < 5 || clean.length > 50) continue;
    if (/\d{2,}/.test(clean)) continue;
    if (/[@#$%&*()_+=\[\]{}|\\:;"'<>,.?/]/.test(clean)) continue;
    if (/www\.|http|\.com|\.br|@/.test(clean)) continue;

    const words = clean.split(/\s+/);

    if (words.length < 2 || words.length > 4) continue;

    let isValidName = true;
    let hasBlacklisted = false;

    for (const word of words) {
      const lower = word.toLowerCase();

      if (blacklist.has(lower)) {
        hasBlacklisted = true;
        isValidName = false;
        break;
      }

      if (['de', 'da', 'do', 'dos', 'das', 'e'].includes(lower)) {
        continue;
      }

      if (!/^[A-ZÀ-Ú]/.test(word)) {
        isValidName = false;
        break;
      }

      if (word === word.toUpperCase() && word.length > 1) {
        isValidName = false;
        break;
      }
    }

    if (isValidName && !hasBlacklisted) {
      return clean;
    }
  }

  return null;
}

function parseDataFromText(text) {

  const email = extractEmail(text);
  const phone = extractPhone(text);
  const name = extractName(text);

  return { name, email, phone };
}

module.exports = {
  parseDataFromText,
  extractEmail,
  extractPhone,
  extractName
};