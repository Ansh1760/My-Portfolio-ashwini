import { useMemo, useState } from "react";
import CertificateCarousel from "../components/CertificateCarousel";
import CertificateModal from "../components/CertificateModal";
import { getCertificates } from "../data/certificates";

export default function Certifications() {
  const certificates = useMemo(() => getCertificates(), []);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500&display=swap');

        .font-display { font-family: 'Fraunces', serif; }
        .font-mono-ui { font-family: 'IBM Plex Mono', monospace; }
        .font-body { font-family: 'Inter', sans-serif; }
      `}</style>

      <section
        id="certifications"
        className="font-body bg-[#0B0F19] px-4 sm:px-6 lg:px-8 py-16 sm:py-20 relative overflow-hidden scroll-mt-20"
      >
        {/* faint grid texture, matches the rest of the site */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(#ECEAE3 1px, transparent 1px), linear-gradient(90deg, #ECEAE3 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />

        <div className="max-w-[1000px] mx-auto relative">
          {/* Heading */}
          <div className="mb-10 sm:mb-12">
            <p className="font-mono-ui text-xs tracking-[0.1em] uppercase text-[#6EC9B8] mb-2">
              {"> credentials & milestones"}
            </p>
            <h2 className="font-display text-[clamp(2rem,5vw,3rem)] text-[#ECEAE3] font-normal mb-3 leading-tight">
              Certifications & Achievements
            </h2>
            <p className="font-body text-sm text-[#8A8F9E] max-w-[600px] leading-relaxed mb-4">
              Continuously learning, growing, and validating my skills through professional
              certifications and achievements.
            </p>
            <div className="w-10 h-px bg-[#232937]" />
          </div>

          {/* Terminal panel */}
          <div className="border border-[#232937] bg-[#131826]">
            {/* title bar */}
            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#232937]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E06C75]/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4A24C]/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#6EC9B8]/70" />
              <span className="font-mono-ui text-[11px] text-[#8A8F9E] ml-2">
                certificates.sh
              </span>
              <span className="font-mono-ui text-[11px] text-[#5C6272] ml-auto">
                {certificates.length} {certificates.length === 1 ? "item" : "items"}
              </span>
            </div>

            {/* prompt line */}
            <div className="font-mono-ui text-[12px] sm:text-[13px] text-[#8A8F9E] px-4 sm:px-6 pt-4 sm:pt-5">
              <span className="text-[#D4A24C]">$</span> ls certificates/ --verified
            </div>

            {/* Carousel body */}
            <div className="px-4 sm:px-6 pt-4 pb-5 sm:pb-6">
              <CertificateCarousel
                certificates={certificates}
                onSelectCertificate={setSelectedCertificate}
              />
            </div>
          </div>
        </div>
      </section>

      <CertificateModal
        certificate={selectedCertificate}
        certificates={certificates}
        onClose={() => setSelectedCertificate(null)}
        onSelectCertificate={setSelectedCertificate}
      />
    </>
  );
}
