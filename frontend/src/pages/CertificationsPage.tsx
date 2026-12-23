import { Award, ExternalLink, ShieldCheck } from "lucide-react";
import { PageTransition } from "../components/PageTransition";
import { SectionHeader } from "../components/SectionHeader";
import { StatusBadge } from "../components/StatusBadge";
import { usePortfolioBundle } from "../hooks/usePortfolio";
import { resolveAssetUrl } from "../services/api";

const PLACEHOLDER_SLOTS = [
  {
    slot: "Slot 01",
    title: "Embedded Systems & IoT Coursework",
    note: "Reserved for verified technical course or workshop certificates uploaded via Admin CMS.",
  },
  {
    slot: "Slot 02",
    title: "C Programming & Hardware Verification",
    note: "Reserved for verified programming or hardware lab credentials uploaded via Admin CMS.",
  },
  {
    slot: "Slot 03",
    title: "Hackathon & Engineering Events",
    note: "Reserved for official participation or merit certificates once issued.",
  },
];

export function CertificationsPage() {
  const { data } = usePortfolioBundle();
  const certifications = data?.certifications || [];

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeader
          eyebrow="Verified Credentials"
          title="Certifications"
          subtitle="Dynamic certification gallery managed through the portfolio database. Placeholder slots appear until official certificates are uploaded."
        />

        {certifications.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert) => {
              const imgUrl = resolveAssetUrl(cert.certificate_image);
              const isPdf = imgUrl.toLowerCase().endsWith(".pdf");

              return (
                <article
                  key={cert.id}
                  className="hairline-border hairline-border-hover flex flex-col overflow-hidden rounded-2xl bg-[#171C26]/90"
                >
                  <div className="relative aspect-[16/10] bg-[#11151D]">
                    {imgUrl && !isPdf ? (
                      <img
                        src={imgUrl}
                        alt={cert.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Award className="h-10 w-10 text-[#C5A46D]" />
                      </div>
                    )}
                    {cert.issue_date && (
                      <div className="absolute right-3 top-3">
                        <StatusBadge label={cert.issue_date} tone="gold" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="font-display text-lg font-semibold text-[#ECEEF3]">
                      {cert.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#648FC5]">{cert.issuing_organisation}</p>
                    {cert.description && (
                      <p className="mt-3 flex-1 text-xs leading-relaxed text-[#929BAA]">
                        {cert.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-3 border-t border-white/[0.07] pt-4">
                      {cert.verification_url && (
                        <a
                          href={cert.verification_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D98245] hover:underline"
                        >
                          Verify Credential <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {imgUrl && isPdf && (
                        <a
                          href={imgUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#80B9C7] hover:underline"
                        >
                          Open Certificate PDF <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {PLACEHOLDER_SLOTS.map((slot) => (
              <div
                key={slot.slot}
                className="flex flex-col justify-between rounded-2xl border border-dashed border-white/[0.14] bg-[#11151D]/70 p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <StatusBadge label="Placeholder Slot" tone="neutral" />
                    <ShieldCheck className="h-4 w-4 text-[#929BAA]/60" />
                  </div>
                  <h2 className="mt-4 font-display text-lg font-medium text-[#ECEEF3]/85">
                    {slot.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#929BAA]">{slot.note}</p>
                </div>
                <div className="mt-6 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-[#929BAA]/60">
                  {slot.slot} · Awaiting verified document
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
