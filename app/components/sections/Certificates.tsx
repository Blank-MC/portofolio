"use client";

import { useState } from "react";
import Image from "next/image";
import { FaAward, FaFilePdf, FaArrowRight } from "react-icons/fa";
import SectionHeading from "../ui/SectionHeading";
import { Stagger, StaggerItem } from "../ui/Primitives";
import { CertificateModal } from "../ui/Modals";
import { certificates, type Certificate } from "../../data/portfolio";
import { useLocale } from "../../lib/i18n";
import { L } from "../../lib/locale";

const copy = {
  eyebrow: L("Penghargaan", "Recognition"),
  title: L("Bukti karya.", "Proof of work."),
  description: L(
    "Beberapa pencapaian yang saya dapatkan selama belajar dan membangun.",
    "A few milestones I've earned while learning and building."
  ),
  pdfTitle: L("Project Competition", "Project Competition"),
  pdfRank: L("Juara 3 · 2023", "3rd Place · 2023"),
  showing: L(
    "sertifikat ditampilkan · klik kartu untuk melihat detail",
    "certificates shown · click a card for details"
  ),
  showAll: L("Lihat semua sertifikat", "View all certificates"),
  showLess: L("Tampilkan lebih sedikit", "Show fewer certificates"),
  more: L("sertifikat lagi", "more"),
};

const INITIAL_VISIBLE = 6;

function CertificateCard({
  certificate,
  onOpen,
}: {
  certificate: Certificate;
  onOpen: () => void;
}) {
  const { t } = useLocale();
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Certificate: ${t(certificate.title)}`}
      className="group glass flex h-full w-full flex-col overflow-hidden rounded-3xl text-left transition hover:border-teal/50 hover:shadow-teal-glow"
    >
      <div className="relative flex aspect-[1.414/1] w-full shrink-0 items-center justify-center overflow-hidden bg-surface">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,184,134,0.12),transparent_65%)]" />
        {certificate.type === "image" ? (
          <div
            className="relative h-full w-full overflow-hidden rounded-lg border border-border-subtle shadow-xl shadow-obsidian/40 transition-transform duration-700 group-hover:scale-[1.03]"
          >
            <Image
              src={certificate.file}
              alt={t(certificate.title)}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-contain bg-obsidian p-2"
            />
          </div>
        ) : (
          <div className="relative flex h-full w-full max-w-[240px] flex-col justify-between rounded-xl border border-border-subtle bg-gradient-to-br from-surface-hover to-surface p-5 shadow-xl shadow-obsidian/40 transition-transform duration-700 group-hover:-rotate-2 group-hover:scale-[1.03]">
            <div className="flex items-start justify-between">
              <FaAward className="text-2xl text-teal" />
              <FaFilePdf className="text-gold/50" />
            </div>
            <div>
              <div className="mb-3 h-10 w-10 rounded-full border border-gold/40" />
              <p className="font-display text-xl leading-tight text-foreground">
                {t(copy.pdfTitle)}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-gold">
                {t(copy.pdfRank)}
              </p>
            </div>
            <div className="flex gap-1">
              <span className="h-px w-8 bg-gold/40" />
              <span className="h-px w-4 bg-gold/20" />
            </div>
          </div>
        )}
        <span className="absolute right-4 top-4 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-teal text-obsidian opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <FaArrowRight />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex min-w-0 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-teal">
          <span className="shrink-0">{certificate.year}</span>
          <span className="h-px w-6 shrink-0 bg-gold/40" />
          <span className="min-w-0 truncate text-muted">{t(certificate.issuer)}</span>
        </div>
        <h3 className="mt-3 line-clamp-2 min-h-[4.25rem] break-words font-display text-2xl leading-snug text-foreground">
          {t(certificate.title)}
        </h3>
        <p className="mt-2 line-clamp-2 min-h-[3rem] text-sm leading-6 text-muted">
          {t(certificate.description)}
        </p>
      </div>
    </button>
  );
}

export default function Certificates() {
  const { t } = useLocale();
  const [showAll, setShowAll] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visible = showAll
    ? certificates
    : certificates.slice(0, INITIAL_VISIBLE);
  const selected = certificates.find((item) => item.id === selectedId) ?? null;
  const step = () => {
    const index = certificates.findIndex((item) => item.id === selectedId);
    if (index < 0) return;
    setSelectedId(certificates[(index + 1) % certificates.length].id);
  };

  return (
    <section id="certificates" className="relative border-t border-border-subtle py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeading
          index="06"
          eyebrow={t(copy.eyebrow)}
          title={t(copy.title)}
          description={t(copy.description)}
        />

        <Stagger className="mt-14 grid auto-rows-fr gap-6 md:grid-cols-2 lg:grid-cols-3" step={0.12}>
          {visible.map((certificate) => (
            <StaggerItem key={certificate.id} className="min-w-0">
              <CertificateCard
                certificate={certificate}
                onOpen={() => setSelectedId(certificate.id)}
              />
            </StaggerItem>
          ))}
        </Stagger>

        <div className="mt-10 flex flex-col items-center gap-4">
          <p className="text-center text-xs text-muted">
            {visible.length} / {certificates.length} {t(copy.showing)}
          </p>
          {certificates.length > INITIAL_VISIBLE && (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              aria-expanded={showAll}
              className="tap-target inline-flex items-center gap-2 rounded-full border border-gold/25 px-5 text-xs font-semibold text-gold transition hover:border-gold hover:bg-gold/10"
            >
              {showAll
                ? t(copy.showLess)
                : `${certificates.length - INITIAL_VISIBLE} ${t(copy.more)} · ${t(copy.showAll)}`}
              <FaArrowRight className={showAll ? "rotate-90" : ""} />
            </button>
          )}
        </div>
      </div>

      <CertificateModal
        certificate={selected}
        onClose={() => setSelectedId(null)}
        onNext={step}
      />
    </section>
  );
}
