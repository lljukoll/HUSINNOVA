<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Invitación a propuesta de innovación – HUS INNOVA</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; background: #eef2f7; padding: 32px 16px; }
  .wrapper { max-width: 580px; margin: 0 auto; }

  /* Header */
  .header { background: #ffffff; border-radius: 12px 12px 0 0; padding: 24px 32px; text-align: center; border-bottom: 3px solid #2563eb; }
  .header img { height: 90px; width: auto; }

  /* Body */
  .body { background: #ffffff; padding: 36px 32px; }
  .greeting { font-size: 22px; font-weight: bold; color: #1e293b; margin-bottom: 8px; }
  .subtitle { font-size: 14px; color: #64748b; margin-bottom: 28px; }

  /* Proposal card */
  .proposal-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px 24px; margin-bottom: 24px; }
  .proposal-label { font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.08em; color: #94a3b8; margin-bottom: 6px; }
  .proposal-title { font-size: 17px; font-weight: bold; color: #1e293b; line-height: 1.4; margin-bottom: 16px; }
  .meta-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #475569; margin-bottom: 8px; }
  .meta-icon { width: 16px; height: 16px; flex-shrink: 0; }
  .badge { display: inline-block; background: #dbeafe; color: #1d4ed8; border-radius: 20px; padding: 4px 12px; font-size: 12px; font-weight: 600; }

  /* Divider */
  .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }

  /* CTA */
  .cta-text { font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 20px; }
  .btn-wrapper { text-align: center; margin-bottom: 20px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #1e40af, #2563eb); color: #ffffff !important; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-size: 15px; font-weight: bold; letter-spacing: 0.02em; }
  .link-fallback { font-size: 12px; color: #94a3b8; text-align: center; word-break: break-all; }
  .link-fallback a { color: #2563eb; }

  /* Footer */
  .footer { background: #1e293b; border-radius: 0 0 12px 12px; padding: 20px 32px; text-align: center; }
  .footer-text { font-size: 12px; color: #94a3b8; line-height: 1.8; }
  .footer-brand { font-size: 13px; font-weight: bold; color: #cbd5e1; margin-bottom: 4px; }
</style>
</head>
<body>
<div class="wrapper">

  <!-- Header con logo -->
  <div class="header">
    @php $logoPath = public_path('images/lgo-hus.png'); @endphp
    @if(file_exists($logoPath))
      <img src="{{ $message->embed($logoPath) }}" alt="Hospital Universitario de Santander" style="height:90px;width:auto;">
    @else
      <div style="color:#1e293b;font-size:24px;font-weight:bold;">Hospital Universitario de Santander</div>
    @endif
  </div>

  <!-- Cuerpo -->
  <div class="body">
    <p class="greeting">¡Te han invitado a innovar!</p>
    <p class="subtitle">
      <strong>{{ $leaderName }}</strong> te ha seleccionado como colaborador en una propuesta de innovación del Hospital Universitario de Santander.
    </p>

    <!-- Tarjeta de propuesta -->
    <div class="proposal-card">
      <p class="proposal-label">Propuesta de innovación</p>
      <p class="proposal-title">{{ $proposalTitle }}</p>

      <div class="meta-row">
        <svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span>Líder: <strong>{{ $leaderName }}</strong></span>
      </div>

      <div class="meta-row">
        <svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
        <span>Perfil requerido: <span class="badge">{{ $profileName }}</span></span>
      </div>
    </div>

    <hr class="divider">

    <p class="cta-text">
      Revisa los detalles de la propuesta y decide si deseas unirte al equipo de trabajo. Tu participación es voluntaria y puedes aceptar o rechazar esta invitación.
    </p>

    <div class="btn-wrapper">
      <a href="{{ $responseUrl }}" class="btn">Ver propuesta y responder</a>
    </div>

    <p class="link-fallback">
      Si el botón no funciona, copia este enlace en tu navegador:<br>
      <a href="{{ $responseUrl }}">{{ $responseUrl }}</a>
    </p>
  </div>

  <!-- Footer -->
  <div class="footer">
    <p class="footer-brand">HUS INNOVA – Lab de Soluciones</p>
    <p class="footer-text">
      Hospital Universitario de Santander<br>
      Este correo fue generado automáticamente, no respondas a este mensaje.
    </p>
  </div>

</div>
</body>
</html>
