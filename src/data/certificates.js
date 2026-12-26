/**
 * Automatic certificate asset discovery using Vite's import.meta.glob.
 *
 * To add certificates:
 * 1. Place image files in `src/assets/` named `certificate1.png`, `certificate2.png`, etc.
 *    (Supports .png, .jpg, .jpeg, .webp)
 * 2. Optionally add custom metadata below keyed by certificate number.
 */

const CERTIFICATE_METADATA = {
  1: {
    title: "Claude Code in Action",
    issuer: "Anthropic",
    date: "Mar 2026",
  },
  2: {
    title: "Data Analytics Job Simulation",
    issuer: "Deloitte · Forage",
    date: "Jun 2026",
  },
  3: {
    title: "MongoDB Overview: Core Concepts and Architecture",
    issuer: "MongoDB",
    date: "Mar 2026",
  },
  4: {
    title: "Smart India Hackathon 2025",
    issuer: "SRMU",
    date: "2025",
  },
  5: {
    title: "Namaste JavaScript",
    issuer: "NamasteDev.com",
  },
};

const discoveredModules = import.meta.glob(
  "../assets/certificate*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}",
  { eager: true, import: "default" }
);

function extractCertificateNumber(fileName) {
  const match = fileName.match(/^certificate(\d+)/i);
  return match ? Number.parseInt(match[1], 10) : Number.POSITIVE_INFINITY;
}

function getFileName(filePath) {
  const parts = filePath.split("/");
  return parts[parts.length - 1] || filePath;
}

export function getCertificates() {
  return Object.entries(discoveredModules)
    .map(([filePath, src]) => {
      const fileName = getFileName(filePath);
      const number = extractCertificateNumber(fileName);
      const hasNumericOrder = Number.isFinite(number);
      const meta = hasNumericOrder ? CERTIFICATE_METADATA[number] : undefined;
      const paddedIndex = hasNumericOrder
        ? String(number).padStart(2, "0")
        : "--";

      return {
        id: fileName,
        number: hasNumericOrder ? number : null,
        indexLabel: paddedIndex,
        fileName,
        src,
        title: meta?.title || (hasNumericOrder ? `Certificate ${paddedIndex}` : fileName),
        issuer: meta?.issuer || null,
        date: meta?.date || null,
      };
    })
    .sort((a, b) => {
      const numA = a.number ?? Number.POSITIVE_INFINITY;
      const numB = b.number ?? Number.POSITIVE_INFINITY;
      if (numA !== numB) return numA - numB;
      return a.fileName.localeCompare(b.fileName);
    });
}
