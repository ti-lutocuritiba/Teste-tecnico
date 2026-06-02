function normalizeFileName(originalName, candidateName) {
  if (!originalName) return null;

  if (candidateName) {
    return `Currículo de ${sanitizeName(candidateName)}`;
  }

  const cleaned = originalName
    .replace(/Ã©/g, "é")
    .replace(/Ã¡/g, "á")
    .replace(/Ã£/g, "ã")
    .replace(/Ãº/g, "ú")
    .replace(/Ã¼/g, "ü")
    .replace(/Ã±/g, "ñ")
    .replace(/Ã/g, "a")
    .replace(/Â/g, "")
    .trim();

  return cleaned;
}

function sanitizeName(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

module.exports = {
  normalizeFileName,
};