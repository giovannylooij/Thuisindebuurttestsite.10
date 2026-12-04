// De bevestigingsmail na een geslaagde betaling (03-12-2026).
//
// Wordt aangeroepen overal waar een betaling op "betaald" komt: in de webhook
// van Mollie en in de statusvraag van de bedankpagina (die kan de webhook net
// voor zijn). Om te zorgen dat er toch maar één mail uitgaat, "claimt" deze
// functie de mail eerst in de database: alleen wie mail_verstuurd_op van leeg
// naar gevuld krijgt, verstuurt hem. Lukt het versturen niet, dan wordt de
// claim weer losgelaten, zodat een volgende melding van Mollie het opnieuw
// probeert.

import { html, mailIsIngesteld, stuurMail } from './mail.ts'

const EURO = (n: unknown) => '€ ' + (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).replace('.', ',')

// deno-lint-ignore no-explicit-any
type Db = any

function opmaak(kop: string, regels: Array<[string, string]>, slot: string, kenmerk: string): { tekst: string, html: string } {
  const tekst = [
    kop, '',
    ...regels.map(([k, v]) => k + ': ' + v), '',
    slot, '',
    'Kenmerk: ' + kenmerk + ' — noem dit als je contact met ons opneemt.', '',
    'Hartelijke groet,', 'Thuis in de Buurt', 'www.thuisindebuurt.nl',
  ].join('\n')
  const rijen = regels.map(([k, v]) =>
    '<tr><td style="padding:4px 14px 4px 0;color:#5b6670;vertical-align:top">' + html(k) +
    '</td><td style="padding:4px 0;font-weight:600">' + html(v) + '</td></tr>').join('')
  const htmlTekst =
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1f2a33;max-width:560px">' +
    '<p style="font-size:17px;font-weight:700;margin:0 0 14px">' + html(kop) + '</p>' +
    '<table style="border-collapse:collapse;margin:0 0 14px">' + rijen + '</table>' +
    '<p style="margin:0 0 14px">' + html(slot) + '</p>' +
    '<p style="margin:0 0 14px;color:#5b6670;font-size:13px">Kenmerk: <strong>' + html(kenmerk) +
    '</strong> — noem dit als je contact met ons opneemt.</p>' +
    '<p style="margin:0">Hartelijke groet,<br>Thuis in de Buurt<br>' +
    '<a href="https://www.thuisindebuurt.nl" style="color:#2d7f7b">www.thuisindebuurt.nl</a></p></div>'
  return { tekst, html: htmlTekst }
}

/** soort: 'aanmelding' (betaalde activiteit) of 'boek'. */
export async function stuurBevestigingAlsNodig(db: Db, soort: 'aanmelding' | 'boek', id: number): Promise<void> {
  if (!mailIsIngesteld()) return
  const tabel = soort === 'boek' ? 'boek_bestellingen' : 'aanmeldingen'
  const nu = new Date().toISOString()

  // De claim: lukt alleen als er betaald is en er nog geen mail uit is.
  const { data: rij, error } = await db
    .from(tabel)
    .update({ mail_verstuurd_op: nu })
    .eq('id', id)
    .eq('betaalstatus', 'betaald')
    .is('mail_verstuurd_op', null)
    .select('*')
    .maybeSingle()
  if (error) { console.error('mail-claim mislukt', error.message); return }
  if (!rij || !rij.email) return

  let onderwerp = ''
  let inhoud: { tekst: string, html: string }
  if (soort === 'boek') {
    const aantal = Number(rij.aantal) || 1
    onderwerp = 'Bedankt voor je bestelling van "Leven is spelen"'
    inhoud = opmaak(
      'Beste ' + (rij.voornaam || '') + ', bedankt voor je bestelling. Je betaling is binnen.',
      [
        ['Boek', '"Leven is spelen" van Margreet Jonkers'],
        ['Aantal', aantal === 1 ? '1 exemplaar' : aantal + ' exemplaren'],
        ['Betaald', EURO(rij.totaal_bedrag)],
        ['Bezorgadres', [rij.straat_huisnummer, [rij.postcode, rij.plaatsnaam].filter(Boolean).join(' ')].filter(Boolean).join(', ')],
      ],
      'We sturen het boek binnen 5 werkdagen naar je toe.',
      rij.kenmerk || '',
    )
  } else {
    let act: Record<string, unknown> | null = null
    if (rij.activiteit_id || rij.clubje_id) {
      // Ook een bewonersinitiatief kan betaald zijn (04-12).
      const r = await db.from(rij.clubje_id ? 'clubjes' : 'activiteiten').select('naam, wanneer, waar, adres')
        .eq('id', rij.clubje_id || rij.activiteit_id).maybeSingle()
      act = r.data || null
    }
    const personen = Number(rij.personen) || 1
    const regels: Array<[string, string]> = [
      [rij.clubje_id ? 'Bewonersinitiatief' : 'Activiteit', String((act && act.naam) || 'activiteit')],
    ]
    if (act && act.wanneer) regels.push(['Wanneer', String(act.wanneer)])
    if (act && (act.waar || act.adres)) regels.push(['Waar', String(act.waar || act.adres)])
    regels.push(['Aantal personen', String(personen)])
    regels.push(['Betaald', EURO(rij.bedrag)])
    onderwerp = 'Je aanmelding is rond: ' + String((act && act.naam) || 'activiteit')
    inhoud = opmaak(
      'Beste ' + (rij.naam || '') + ', je betaling is binnen en je plek staat vast.',
      regels,
      'Heb je vragen of kun je toch niet? Beantwoord dan deze mail.',
      rij.kenmerk || '',
    )
  }

  const gelukt = await stuurMail({ aan: rij.email, onderwerp, tekst: inhoud.tekst, html: inhoud.html })
  if (!gelukt) {
    // Claim loslaten, dan probeert een volgende melding het opnieuw.
    await db.from(tabel).update({ mail_verstuurd_op: null }).eq('id', id).eq('mail_verstuurd_op', nu)
  } else {
    console.log('bevestiging verstuurd', JSON.stringify({ soort, id, kenmerk: rij.kenmerk }))
  }
}
