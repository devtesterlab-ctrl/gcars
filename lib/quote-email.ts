import { escapeHtml } from "@/lib/email-templates";
import { normalizeKilometers, type QuotePayload } from "@/lib/quote-schema";
import { buildWhatsappUrl, phoneToWhatsappDigits } from "@/lib/whatsapp";

export interface QuoteEmailContext {
  agencyName: string;
  solicitudId: string;
  fecha: string;
  hora: string;
  data: QuotePayload;
}

function formatKm(rawKm: string): string {
  const num = normalizeKilometers(rawKm);
  if (Number.isNaN(num)) return escapeHtml(rawKm);
  return `${new Intl.NumberFormat("es-AR").format(num)} km`;
}

export function buildQuoteEmailHtml(ctx: QuoteEmailContext): string {
  const { agencyName, solicitudId, fecha, hora, data } = ctx;
  const kmFormatted = formatKm(data.km);
  const detallesHtml = data.detalles
    ? escapeHtml(data.detalles).replace(/\n/g, "<br />")
    : '<span style="color:#78716c;font-style:italic;">Sin detalles adicionales</span>';

  const waDigits = phoneToWhatsappDigits(data.telefono);
  const waMessage = `Hola ${data.nombre}! Te escribimos de ${agencyName} por la cotización de tu ${data.marca} ${data.modelo} (${data.anio}).`;
  const waUrl = waDigits ? buildWhatsappUrl(waDigits, waMessage) : null;
  const mailSubject = `Cotización ${agencyName} - ${data.marca} ${data.modelo} (${data.anio})`;
  const mailtoUrl = data.email
    ? `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(mailSubject)}`
    : null;

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Ficha de Cotización - ${escapeHtml(agencyName)}</title>
  </head>
  <body style="margin:0;padding:24px 12px;background-color:#f5f5f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1c1917;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#ffffff;border:1px solid #e7e5e4;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="height:5px;background-color:#c81e1e;font-size:0;line-height:0;">&nbsp;</td>
      </tr>
      <tr>
        <td style="padding:24px 28px;background-color:#1c1917;color:#ffffff;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td style="vertical-align:middle;">
                <span style="font-size:20px;font-weight:800;letter-spacing:0.03em;">
                  ${escapeHtml(agencyName)}
                </span>
                <div style="font-size:12px;color:#d6d3d1;margin-top:4px;">
                  Ficha de Solicitud de Cotización
                </div>
              </td>
              <td style="text-align:right;vertical-align:middle;">
                <div style="display:inline-block;padding:6px 12px;background-color:#292524;border:1px solid #44403c;border-radius:999px;font-size:12px;font-weight:700;color:#fca5a5;">
                  ${escapeHtml(solicitudId)}
                </div>
                <div style="font-size:11px;color:#a8a29e;margin-top:6px;">
                  ${escapeHtml(fecha)} · ${escapeHtml(hora)}
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h2 style="margin:0 0 12px 0;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#c81e1e;">
            Datos del solicitante
          </h2>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;background-color:#fafaf9;border:1px solid #e7e5e4;border-radius:8px;">
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;width:36%;font-size:13px;color:#57534e;font-weight:600;">Nombre</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;font-size:14px;color:#1c1917;font-weight:700;">${escapeHtml(data.nombre)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;font-size:13px;color:#57534e;font-weight:600;">Teléfono</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;font-size:14px;color:#1c1917;">${data.telefono ? escapeHtml(data.telefono) : "No informado"}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;font-size:13px;color:#57534e;font-weight:600;">Email</td>
              <td style="padding:10px 14px;font-size:14px;color:#1c1917;">${data.email ? escapeHtml(data.email) : "No informado"}</td>
            </tr>
          </table>

          <h2 style="margin:0 0 12px 0;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#c81e1e;">
            Vehículo a cotizar
          </h2>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;background-color:#fafaf9;border:1px solid #e7e5e4;border-radius:8px;">
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;width:36%;font-size:13px;color:#57534e;font-weight:600;">Marca y modelo</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;font-size:15px;color:#1c1917;font-weight:700;">${escapeHtml(data.marca)} ${escapeHtml(data.modelo)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;font-size:13px;color:#57534e;font-weight:600;">Año</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;font-size:14px;color:#1c1917;font-weight:600;">${escapeHtml(data.anio)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;font-size:13px;color:#57534e;font-weight:600;">Kilometraje</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e7e5e4;font-size:14px;color:#1c1917;font-weight:600;">${kmFormatted}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;font-size:13px;color:#57534e;font-weight:600;vertical-align:top;">Detalles</td>
              <td style="padding:10px 14px;font-size:14px;color:#1c1917;line-height:1.5;">${detallesHtml}</td>
            </tr>
          </table>

          ${
            waUrl || mailtoUrl
              ? `<table role="presentation" cellspacing="0" cellpadding="0"><tr>${
                  waUrl
                    ? `<td style="padding-right:10px;"><a href="${waUrl}" style="display:inline-block;padding:12px 20px;background-color:#16a34a;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:8px;">Responder por WhatsApp</a></td>`
                    : ""
                }${
                  mailtoUrl
                    ? `<td><a href="${mailtoUrl}" style="display:inline-block;padding:12px 20px;background-color:#1c1917;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:8px;">Responder por Email</a></td>`
                    : ""
                }</tr></table>`
              : ""
          }
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildQuoteEmailText(ctx: QuoteEmailContext): string {
  const { agencyName, solicitudId, fecha, hora, data } = ctx;
  const kmNum = normalizeKilometers(data.km);
  const kmText = Number.isNaN(kmNum) ? data.km : `${new Intl.NumberFormat("es-AR").format(kmNum)} km`;

  return [
    `${agencyName} — NUEVA SOLICITUD DE COTIZACIÓN`,
    `ID: ${solicitudId} | ${fecha} ${hora}`,
    "",
    `Nombre: ${data.nombre}`,
    `Teléfono: ${data.telefono || "No informado"}`,
    `Email: ${data.email || "No informado"}`,
    "",
    `Vehículo: ${data.marca} ${data.modelo} (${data.anio})`,
    `Kilometraje: ${kmText}`,
    `Detalles: ${data.detalles || "Sin detalles adicionales"}`,
  ].join("\n");
}
