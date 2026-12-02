import { useParams, Link } from 'react-router';
import { Printer, ArrowLeft } from 'lucide-react';
import { useCertificate } from '@/hooks/useCertificates';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ROUTES } from '@/config/routes';

const NAVY = '#1F4F8B';
const NAVY_DARK = '#163E70';
const PILL_BLUE_STRONG = '#6CB8E5';
const FOOTER_GRAD_FROM = '#7CC5EA';
const FOOTER_GRAD_TO   = '#1F4F8B';

function formatDateLong(dateStr: string): string {
  return `Bucaramanga, ${new Date(dateStr).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })}`;
}

const RANK_LABEL: Record<number, string> = {
  1: 'PRIMER PUESTO',
  2: 'SEGUNDO PUESTO',
  3: 'TERCER PUESTO',
};

function joinNames(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} y ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}

export function CertificatePrintPage() {
  const { certificateId } = useParams();
  const { data: certificate, isLoading } = useCertificate(Number(certificateId));

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!certificate) {
    return (
      <div className="text-center py-16">
        <p className="text-[hsl(var(--muted-foreground))]">Certificado no encontrado.</p>
        <Link to={ROUTES.CERTIFICATES} className="text-sm text-[hsl(var(--primary))] hover:underline mt-2 inline-block">
          Volver
        </Link>
      </div>
    );
  }

  const year = certificate.project?.year ?? new Date().getFullYear();
  const rankPosition = certificate.project?.rank_position ?? null;
  const rankLabel = rankPosition ? RANK_LABEL[rankPosition] : 'RECONOCIMIENTO';
  const teamMembers = certificate.project?.team_members ?? [];

  const recipientNames = teamMembers.length > 0
    ? teamMembers.map((m) => m.name)
    : (certificate.user?.name ? [certificate.user.name] : []);
  const recipientsText = joinNames(recipientNames);

  return (
    <div data-print-root style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <div className="print:hidden flex items-center gap-3 px-6 py-3 bg-white border-b border-gray-200">
        <Link
          to={ROUTES.CERTIFICATES}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>
        <div className="flex-1" />
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-700"
        >
          <Printer className="w-4 h-4" />
          Imprimir / Descargar PDF
        </button>
      </div>

      <div className="print:p-0 cert-sheet-wrapper" style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
        <div
          className="bg-white print:shadow-none cert-sheet"
          style={{
            width: '297mm',
            height: '210mm',
            boxShadow: '0 4px 32px rgba(0,0,0,0.12)',
            position: 'relative',
            boxSizing: 'border-box',
            overflow: 'hidden',
            fontFamily: '"Inter", "Segoe UI", -apple-system, sans-serif',
            background: '#f9fafb',
          }}
        >
          <svg
            style={{ position: 'absolute', top: '-60mm', left: '-40mm' }}
            width="320" height="320" viewBox="0 0 320 320"
          >
            <circle cx="160" cy="160" r="155" fill="none" stroke={NAVY_DARK} strokeWidth="1.6" />
          </svg>
          <svg
            style={{ position: 'absolute', top: '40mm', left: '-10mm' }}
            width="90" height="90" viewBox="0 0 90 90"
          >
            <circle cx="45" cy="45" r="42" fill="none" stroke={NAVY_DARK} strokeWidth="1.6" />
          </svg>

          {/* Watermark: clip-path circle removes the PNG's white square corners (which would
              turn gray after the invert filter). invert+brightness turns blue near-white
              (invisible on the white sheet) and the white figure becomes light gray.
              Wrapper has overflow:hidden so the oversized watermark stays inside on print. */}
          <div style={{
            position: 'absolute', top: 0, left: 0,
            width: '100%', height: '100%',
            overflow: 'hidden',
            zIndex: 0,
            pointerEvents: 'none',
          }}>
            <img
              src="/hus-watermark.png"
              alt=""
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '400mm',
                height: '300mm',
                objectFit: 'contain',
                clipPath: 'circle(46% at 50% 50%)',
                WebkitClipPath: 'circle(46% at 50% 50%)',
                filter: 'invert(1) grayscale(1) brightness(2.6) opacity(0.09)',
              }}
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
          </div>

          <div style={{
            position: 'relative', zIndex: 1,
            width: '100%', height: '100%',
            padding: '14mm 22mm 0',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            boxSizing: 'border-box',
          }}>
            <div style={{ position: 'relative', textAlign: 'center', marginBottom: '4mm' }}>
              <div style={{
                position: 'absolute', top: '-6px', left: '50%',
                transform: 'translateX(-50%) rotate(-2deg)', zIndex: 3,
              }}>
                <span style={{
                  display: 'inline-block',
                  background: `linear-gradient(180deg, #BDE3F4 0%, ${PILL_BLUE_STRONG} 100%)`,
                  color: 'white', fontSize: '14px', fontWeight: 900,
                  padding: '4px 16px', borderRadius: '6px',
                  letterSpacing: '0.18em',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
                }}>
                  PREMIO
                </span>
              </div>

              <h1 style={{
                fontSize: '60px', fontWeight: 900, color: NAVY,
                letterSpacing: '0.005em', margin: '14px 0 0', lineHeight: 1,
                fontFamily: '"Inter", "Segoe UI", sans-serif',
              }}>
                HUS INNOVA
              </h1>

              <div style={{ position: 'relative', marginTop: '-10px', zIndex: 3 }}>
                <span style={{
                  display: 'inline-block',
                  background: `linear-gradient(180deg, #BDE3F4 0%, ${PILL_BLUE_STRONG} 100%)`,
                  color: 'white', fontSize: '12px', fontWeight: 900,
                  padding: '3px 18px', borderRadius: '6px',
                  letterSpacing: '0.22em',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
                  transform: 'rotate(-1deg)',
                }}>
                  {year}
                </span>
              </div>
            </div>

            <p style={{
              fontSize: '24px', fontWeight: 900, color: '#3a3a3a',
              letterSpacing: '0.55em', margin: '7mm 0 4mm', textAlign: 'center',
              textTransform: 'uppercase', textIndent: '0.55em',
            }}>
              {rankLabel}
            </p>

            <h2 style={{
              fontSize: '52px', fontWeight: 900, color: NAVY,
              margin: '0 0 5mm', textAlign: 'center', lineHeight: 1.05,
              maxWidth: '240mm', letterSpacing: '-0.01em',
            }}>
              {certificate.project?.name}
            </h2>

            {recipientsText && (
              <div style={{
                background: PILL_BLUE_STRONG,
                color: 'white',
                padding: '11px 30px',
                borderRadius: '999px',
                fontSize: '20px',
                fontWeight: 800,
                textAlign: 'center',
                maxWidth: '230mm',
                lineHeight: 1.3,
                marginBottom: '7mm',
                boxShadow: '0 4px 12px rgba(31,79,139,0.22)',
              }}>
                {recipientsText}
              </div>
            )}

            <p style={{
              fontSize: '14px', color: '#444', fontStyle: 'italic',
              margin: '0 0 4mm', textAlign: 'center', maxWidth: '180mm', lineHeight: 1.5,
              fontWeight: 500,
            }}>
              Por su aporte a la innovación y su impacto transformador<br />
              en la ESE HUS, demostrando su compromiso con la excelencia
            </p>

            {/* Date is always the current print date (intentional, not the issued_at) */}
            <p style={{
              fontSize: '12px', color: '#1a1a1a', margin: '0', textAlign: 'center',
            }}>
              {formatDateLong(new Date().toISOString())}
            </p>

            <div style={{ flex: 1 }} />

            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40mm',
              width: '100%', maxWidth: '230mm', marginBottom: '54mm',
            }}>
              {[
                {
                  name: certificate.signed_by_director,
                  title: 'Gerente ESE Hospital Universitario de Santander',
                },
                {
                  name: certificate.signed_by_research_subdirector,
                  title: 'Subgerente de Gestión para la Docencia e Investigación',
                },
              ].map((sig, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div style={{ borderTop: '1.5px solid #1a1a1a', paddingTop: '6px' }}>
                    <p style={{ fontSize: '14px', fontWeight: 800, color: '#1a1a1a', margin: '0 0 2px' }}>
                      {sig.name || ''}
                    </p>
                    <p style={{ fontSize: '10.5px', fontStyle: 'italic', color: '#444', margin: 0 }}>
                      {sig.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{
            position: 'absolute', left: 0, right: 0, bottom: 0,
            height: '14mm',
            background: `linear-gradient(90deg, ${FOOTER_GRAD_FROM} 0%, ${FOOTER_GRAD_TO} 75%)`,
            zIndex: 1,
          }} />

          <div style={{
            position: 'absolute', left: '12mm', right: '12mm', bottom: '6mm',
            height: '34mm',
            background: 'white',
            borderRadius: '999px',
            zIndex: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '4mm 18mm',
            boxShadow: '0 4px 14px rgba(31,79,139,0.18)',
          }}>
            <img
              src="/logos-institucionales.png"
              alt="Logos institucionales"
              style={{
                maxHeight: '24mm',
                maxWidth: '100%',
                objectFit: 'contain',
              }}
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
          </div>

          <p style={{
            position: 'absolute', left: '14mm', bottom: '3mm',
            fontSize: '7.5px', color: 'rgba(255,255,255,0.85)', letterSpacing: '0.08em', zIndex: 3,
          }}>
            N.° {String(certificate.id).padStart(6, '0')} · GID-INV · HUS INNOVA
          </p>
        </div>
      </div>

      <style>{`
        @page { size: 297mm 210mm; margin: 0; }
        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            width: 297mm !important;
            height: 210mm !important;
          }
          .print\\:hidden { display: none !important; }
          .print\\:shadow-none { box-shadow: none !important; }
          /* Collapse all wrapper layout — the sheet itself becomes the page */
          [data-print-root] {
            min-height: 0 !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
          }
          .cert-sheet-wrapper {
            display: block !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
          }
          .cert-sheet {
            margin: 0 !important;
            box-shadow: none !important;
            width: 297mm !important;
            height: 210mm !important;
            page-break-after: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
