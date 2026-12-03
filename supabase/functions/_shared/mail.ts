// Mail versturen vanuit de betaalfuncties (03-12-2026).
//
// De mail van thuisindebuurt.nl loopt via Hostnet. We versturen dus gewoon
// vanaf een bestaande Hostnet-mailbox, via de uitgaande mailserver van Hostnet.
// Supabase laat uitgaand verkeer over poort 25 en 587 niet toe; poort 465
// (versleuteld vanaf het begin) wel, en die ondersteunt Hostnet.
//
// Secrets (zet Giovanny zelf in Supabase, nooit in de code of in de chat):
//   MAIL_WACHTWOORD   wachtwoord van de afzender-mailbox      (verplicht)
//   MAIL_AFZENDER     standaard info@thuisindebuurt.nl
//   MAIL_KOPIE        optioneel: een kopie van elke bevestiging naar de redactie
//   MAIL_SERVER       standaard smtp.hostnet.nl
//   MAIL_POORT        standaard 465
//
// Staat MAIL_WACHTWOORD er niet, dan wordt er niets verstuurd en gaat de
// rest gewoon door: een betaling mag nooit mislukken door een mail.

import { SMTPClient } from 'https://deno.land/x/denomailer@1.6.0/mod.ts'

export function mailIsIngesteld(): boolean {
  return !!Deno.env.get('MAIL_WACHTWOORD')
}

export async function stuurMail(opties: {
  aan: string
  onderwerp: string
  tekst: string
  html: string
}): Promise<boolean> {
  const wachtwoord = Deno.env.get('MAIL_WACHTWOORD')
  if (!wachtwoord) {
    console.log('mail overgeslagen: MAIL_WACHTWOORD staat niet ingesteld')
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
