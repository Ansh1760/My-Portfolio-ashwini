import { useEffect, useRef } from "react";
import { X, ArrowLeft, ArrowRight } from "lucide-react";

export default function CertificateModal({
  certificate,
  certificates = [],
  onClose,
  onSelectCertificate,
}) {
  const closeButtonRef = useRef(null);

  const currentIndex = certificate
    ? certificates.findIndex((item) => item.id === certificate.id)
    : -1;
  const hasMultiple = certificates.length > 1 && currentIndex !== -1;

  const handlePrev = () => {
    if (!hasMultiple) return;
    const prevIndex = (currentIndex - 1 + certificates.length) % certificates.length;
    onSelectCertificate(certificates[prevIndex]);
  };

  const handleNext = () => {
    if (!hasMultiple) return;
    const nextIndex = (currentIndex + 1) % certificates.length;
    onSelectCertificate(certificates[nextIndex]);
  };

  useEffect(() => {
    if (!certificate) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && hasMultiple) {
        const prevIndex = (currentIndex - 1 + certificates.length) % certificates.length;
        onSelectCertificate(certificates[prevIndex]);
      } else if (e.key === "ArrowRight" && hasMultiple) {
        const nextIndex = (currentIndex + 1) % certificates.length;
        onSelectCertificate(certificates[nextIndex]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [certificate, certificates, currentIndex, hasMultiple, onClose, onSelectCertificate]);

  if (!certificate) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate preview: ${certificate.title}`}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0B0F19]/85 backdrop-blur-md p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[960px] max-h-[92vh] flex flex-col border border-[#232937] bg-[#131826] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Terminal title bar matching portfolio modals */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#232937] shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E06C75]/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#D4A24C]/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#6EC9B8]/70" />
          <span className="font-mono-ui text-[11px] text-[#8A8F9E] ml-2 truncate">
            {certificate.fileName}
          </span>

          <div className="ml-auto flex items-center gap-2">
            {hasMultiple && (
              <span className="font-mono-ui text-[11px] text-[#5C6272] hidden sm:inline">
                {currentIndex + 1} / {certificates.length}
              </span>
            )}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close certificate preview"
              className="p-1.5 border border-[#232937] bg-[#0B0F19] text-[#8A8F9E] hover:text-[#ECEAE3] hover:border-[#D4A24C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A24C] transition-colors"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Full-size uncropped image viewport */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#0B0F19] p-2.5 sm:p-6 overflow-auto">
          <img
            src={certificate.src}
            alt={certificate.title}
            className="max-h-[60vh] sm:max-h-[70vh] max-w-full w-auto h-auto object-contain border border-[#232937]"
          />
        </div>

        {/* Footer metadata & navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-t border-[#232937] bg-[#131826] shrink-0">
          <div className="min-w-0">
            <h3 className="font-display text-[#ECEAE3] text-[1rem] sm:text-[1.1rem] font-normal truncate">
              {certificate.title}
            </h3>
            {(certificate.issuer || certificate.date) && (
              <p className="font-mono-ui text-[11.5px] text-[#8A8F9E] truncate">
                {[certificate.issuer, certificate.date].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>

          {hasMultiple && (
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous certificate"
                className="w-8 h-8 border border-[#232937] bg-[#0B0F19] flex items-center justify-center text-[#8A8F9E] hover:border-[#D4A24C] hover:text-[#D4A24C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A24C] transition-colors"
              >
                <ArrowLeft size={14} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next certificate"
                className="w-8 h-8 border border-[#232937] bg-[#0B0F19] flex items-center justify-center text-[#8A8F9E] hover:border-[#D4A24C] hover:text-[#D4A24C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A24C] transition-colors"
              >
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
