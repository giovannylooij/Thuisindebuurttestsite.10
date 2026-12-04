// Mail versturen vanuit de betaalfuncties (03-12-2026).
//
// De mail van thuisindebuurt.nl loopt via Hostnet. We versturen dus gewoon
// vanaf een bestaande Hostnet-mailbox, via de uitgaande mailserver van Hostnet.
// Supabase laat uitgaand verkeer over poort 25 en 587 niet toe; poort 465
// (versleuteld vanaf het begin) wel, en die ondersteunt Hostnet.
//
// Secrets (zet Giovanny zelf in Supabase, nooit in de code of in de chat):
//   MAIL_WACHTWOORD   wachtwoord van de afzender-mailbox (alleen nodig zonder Resend)
//   MAIL_AFZENDER     standaard info@thuisindebuurt.nl
//   MAIL_KOPIE        optioneel: een kopie van elke bevestiging naar de redactie
//   MAIL_SERVER       standaard smtp.hostnet.nl
//   MAIL_POORT        standaard 465
//
// Of via Resend (04-12, keuze Giovanny): staat RESEND_API_KEY ingesteld,
// dan gaat de mail via Resend en is MAIL_WACHTWOORD niet nodig. Het
// afzenderadres moet dan op een domein staan dat in Resend is geverifieerd.
//   RESEND_API_KEY    sleutel van Resend (re_...)
//
// Staat geen van beide er, dan wordt er niets verstuurd en gaat de rest
// gewoon door: een betaling mag nooit mislukken door een mail.

import { SMTPClient } from 'https://deno.land/x/denomailer@1.6.0/mod.ts'

export function mailIsIngesteld(): boolean {
  return !!(Deno.env.get('RESEND_API_KEY') || Deno.env.get('MAIL_WACHTWOORD'))
}

async function viaResend(sleutel: string, opties: { aan: string, onderwerp: string, tekst: string, html: string }): Promise<boolean> {
  const afzender = Deno.env.get('MAIL_AFZENDER') || 'info@thuisindebuurt.nl'
  const kopie = Deno.env.get('MAIL_KOPIE') || ''
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + sleutel, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Thuis in de Buurt <' + afzender + '>',
        to: [opties.aan],
        ...(kopie ? { bcc: [kopie] } : {}),
        reply_to: Deno.env.get('MAIL_ANTWOORD') || afzender,
        subject: opties.onderwerp,
        text: opties.tekst,
        html: opties.html,
      }),
    })
    if (!res.ok) {
      console.error('Resend weigerde de mail', res.status, (await res.text()).slice(0, 300))
      return false
    }
    return true
  } catch (e) {
    console.error('Resend niet bereikbaar', String(e))
    return false
  }
}

export async function stuurMail(opties: {
  aan: string
  onderwerp: string
  tekst: string
  html: string
}): Promise<boolean> {
  const resend = Deno.env.get('RESEND_API_KEY')
  if (resend) return viaResend(resend, opties)
  const wachtwoord = Deno.env.get('MAIL_WACHTWOORD')
  if (!wachtwoord) {
    console.log('mail overgeslagen: RESEND_API_KEY en MAIL_WACHTWOORD staan niet ingesteld')
    return false
  }
  const afzender = Deno.env.get('MAIL_AFZENDER') || 'info@thuisindebuurt.nl'
  const kopie = Deno.env.get('MAIL_KOPIE') || ''
  const client = new SMTPClient({
    connection: {
      hostname: Deno.env.get('MAIL_SERVER') || 'smtp.hostnet.nl',
      port: Number(Deno.env.get('MAIL_POORT') || 465),
      tls: true,
      auth: { username: afzender, password: wachtwoord },
    },
  })
  try {
    await client.send({
      from: 'Thuis in de Buurt <' + afzender + '>',
      to: opties.aan,
      ...(kopie ? { bcc: kopie } : {}),
      replyTo: afzender,
      subject: opties.onderwerp,
      content: opties.tekst,
      html: opties.html,
    })
    return true
  } catch (e) {
    console.error('mail versturen mislukt', String(e))
    return false
  } finally {
    try { await client.close() } catch { /* al dicht */ }
  }
}

/** Tekst veilig in html zetten. */
export function html(t: unknown): string {
  return String(t ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
