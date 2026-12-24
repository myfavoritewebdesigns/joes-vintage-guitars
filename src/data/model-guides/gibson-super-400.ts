import type {GuideBlock, GuidePhoto, ModelGuideData} from '../../components/model-guide/types';
import {authorBio} from './helpers';
import s1938Front from '../../assets/blog/gibson-super-400-ces-history-authentication-value/1938-gibson-super-400-sunburst-front.jpg';
import s1938Back from '../../assets/blog/gibson-super-400-ces-history-authentication-value/1938-gibson-super-400-maple-back.jpg';
import s1957Front from '../../assets/blog/gibson-super-400-ces-history-authentication-value/1957-gibson-super-400-sunburst-front.jpg';
import s1957Head from '../../assets/blog/gibson-super-400-ces-history-authentication-value/1957-gibson-super-400-headstock.jpg';
import s1964Front from '../../assets/blog/gibson-super-400-ces-history-authentication-value/1964-gibson-super-400-sunburst-front.jpg';
import s1964Back from '../../assets/blog/gibson-super-400-ces-history-authentication-value/1964-gibson-super-400-sunburst-maple-back.jpg';
import s1969Front from '../../assets/blog/gibson-super-400-ces-history-authentication-value/1969-gibson-super-400-sunburst-front.jpg';
import sThinline from '../../assets/blog/gibson-super-400-ces-history-authentication-value/gibson-super-400-thinline-front.jpg';
import sBlack from '../../assets/blog/gibson-super-400-ces-history-authentication-value/gibson-super-400-black-front.jpg';

// The Super 400 guide was a long markdown article (2026-08-26). Same URL, title,
// facts, values and photos, now laid out through the shared model-guide kit.
const photo = (src: GuidePhoto['src'], alt: string, caption: string, extra: Partial<GuidePhoto> = {}): GuidePhoto => ({src, alt, caption, ...extra});
const ph = {
  s1938Front: photo(s1938Front, 'A 1938 Gibson Super 400 in sunburst with a floating DeArmond pickup, in a brown case with magenta lining.', 'A 1938 Super 400 with a floating DeArmond pickup. Those were popular in the early days of electric guitars, when players wanted to amplify an acoustic.', {captionBelow: true}),
  s1938Back: photo(s1938Back, 'Figured maple back of a 1938 Gibson Super 400, with a Super 400 heel cap and magenta case lining.', 'Same 1938 Super 400, maple back. Figured maple, Super 400 on the heel cap.', {captionBelow: true}),
  s1957Front: photo(s1957Front, 'A 1957 Gibson Super 400 CES in sunburst, later factory-refinished and converted to stereo in the early 1960s, in a magenta-lined case.', 'A 1957 Super 400 CES. This one went back to the factory in the early 1960s to be refinished and converted to stereo.', {captionBelow: true}),
  s1957Head: photo(s1957Head, 'Headstock of a 1957 Gibson Super 400 CES with a STEREO truss rod cover from an early-1960s factory conversion.', 'Same 1957 Super 400 CES. The STEREO truss rod cover is from that early-1960s factory conversion.', {captionBelow: true}),
  s1964Front: photo(s1964Front, 'A 1964 Gibson Super 400 CES with a sharp Florentine cutaway, two pickups, and a Super 400 tailpiece, in an orange-lined case.', 'A 1964 Super 400 CES with the sharp Florentine cutaway.'),
  s1964Back: photo(s1964Back, 'Figured maple back of a 1964 Gibson Super 400 CES, showing the sharp Florentine cutaway and orange case lining.', 'Same 1964 Super 400 CES, maple back. Sharp Florentine cutaway.', {captionBelow: true}),
  s1969Front: photo(s1969Front, 'A 1969 Gibson Super 400 acoustic with an added Johnny Smith pickup, in an orange-lined case.', 'A 1969 Super 400 acoustic with an added Johnny Smith pickup.', {captionBelow: true}),
  sThinline: photo(sThinline, 'A 2010s custom-ordered Gibson Super 400 thinline from Gibson Custom Shop, with engraved pickups, in a green-lined case.', 'A 2010s custom-ordered Super 400 thinline from Gibson Custom Shop, with engraved pickups.', {captionBelow: true}),
  sBlack: photo(sBlack, 'A 1990s Gibson Super 400 in black finish, in a magenta-lined case.', 'A 1990s Super 400 in black.', {captionBelow: true}),
};

const p = (html: string): GuideBlock => ({type: 'prose', html});
// Same markup as the kit's table block, for a table that needs a link in a cell.
const htmlTable = (caption: string, columns: string[], rows: string[][]): GuideBlock => p(
  `<div class="mg-table-wrap" tabindex="0" role="region" aria-label="${caption}"><table><caption>${caption}</caption><thead><tr>${columns.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
);

export const superFourHundredGuides: ModelGuideData[] = [{
  slug: 'gibson-super-400-ces-history-authentication-value',
  brand: 'Gibson',
  kind: 'article',
  category: ['specific-model-highlights', 'Specific Model Highlights'],
  faqSubtitle: 'The Gibson Super 400',
  closingTitle: 'Selling A Super 400 To Joe’s Vintage Guitars',
  assessmentNote: 'These are asking and documented-sold ranges, not a quote and not a promise yours will bring the top number.',
  title: 'Vintage Gibson Super 400 Value Guide: 1934 to 1969',
  seoTitle: 'Vintage Gibson Super 400 CES Value Guide',
  description: 'Super 400 and Super 400 CES values era by era, with documented sold comps from $5,780 to $18,500 and how to date yours by cutaway, pickups, and label.',
  eyebrow: 'Gibson Super 400 And Super 400 CES · 1934 To 1969',
  dek: 'How to date a Super 400 or Super 400 CES from the cutaway, pickups, label, and our Kalamazoo shipping totals, plus 2026 dealer value as ranges.',
  date: 'August 26, 2026',
  authorBio,
  sellLabel: 'Sell My Gibson',
  sellHref: '/sell-my-gibson-guitar/',
  hero: ph.s1964Front,
  glanceTitle: 'Super 400 Values, 2026',
  glance: [
    ['1934 To 1941 Acoustic', '$14,000 to $18,000 asking'],
    ['1954 To 1956 Alnico CES', '$7,415 to $15,000 sold'],
    ['1957 To 1960 PAF CES', '$24,800 to $32,200 estimate'],
    ['1961 To 1968 Florentine CES', '$6,699 to $18,500 sold'],
  ],
  secondaryActions: [{label: 'View Super 400 Values', href: '#what-its-worth'}, {label: 'Date Your Super 400', href: '#dating'}],
  intro: {
    html: `<p>The Gibson Super 400 is an 18 inch carved archtop, named for its $400 list price when Kalamazoo introduced the acoustic in 1934. The Super 400 CES (Cutaway Electric Spanish) followed in 1951 with two factory pickups, and our <a href="/post/gibson-shipping-totals-1948-1979/">Gibson shipping totals</a> show how scarce that first electric year was: 2 sunburst Super 400CES guitars, and no natural.</p><p>I buy Super 400s, L-5s, and ES-355s on purpose. The <a href="/sell-my-gibson-guitar/">Sell My Gibson Guitar</a> page says so because these carved-tops are the top of the catalog, from anywhere in the country. This post stays on the Super 400 and Super 400 CES: history, year-by-year changes, how to date one, how to check yours, and dealer value as ranges. The photos below are guitars that came through the shop.</p><p>If you want a year on the guitar in front of you while you read, keep the <a href="/how-to-read-gibson-serial-numbers/">Gibson serial number guide</a> open. If you want a number on yours, send photos through the <a href="/free-appraisal/">free appraisal</a> form.</p>`,
    calloutTitle: 'Asking Is Not Sold',
    callout: 'Asking prices run ahead of completed sales everywhere in this market, so the value tables on this page keep the two apart and say which is which.',
  },
  sections: [
    {type: 'section', id: 'what-its-worth', nav: 'Values At A Glance', title: 'What A Vintage Super 400 Is Worth: 1934 To 1969 At A Glance', eyebrow: 'Sold And Asking, Kept Apart', blocks: [
      p(`<p>Documented Reverb sold comps on Super 400 CES guitars run from <strong>$5,780</strong> (Very Good, a 1954 to 1956, sold 2019) to <strong>$18,500</strong> (Excellent, a 1961 to 1968, sold 2021). Pre-war acoustics ask higher. Asking prices run ahead of completed sales everywhere in this market, so this table keeps the two apart and says which is which. Dated sources, the full comps, and the deductions that move these numbers are in <a href="#value">What A Vintage Super 400 Is Worth</a>.</p>`),
      {type: 'table', valueChart: true, caption: 'Super 400 Values By Era, 2026', columns: ['Era', 'What It Is', '2026 Figure', 'Sold Or Asking'], rows: [
        ['1934 to 1941', 'Acoustic Super 400, non-cutaway', '$14,000 to $18,000', 'Asking on clean examples. The mixed 1934 to 1955 guide range is lower: $5,650 to $18,900'],
        ['1939 to 1942', 'Super 400 Premier, cutaway acoustic', '$21,150 to $27,000', 'Asking only. I have no matching sold pair'],
        ['1948 to 1955', 'Postwar acoustic Super 400 and Super 400c', 'No published band', 'Scarce in some years. 3 non-cutaway shipped in 1955'],
        ['1951 to 1953', 'P-90 Super 400 CES', 'No dated sold comp', 'First electric year: 2 shipped in 1951'],
        ['1954 to 1956', 'Alnico V staple CES', '$7,415 to $15,000', 'Sold. Good in 2022 to Excellent in 2024'],
        ['1957 to 1960', 'PAF humbucker, Venetian CES', '$24,800 to $32,200', 'Guide-based estimate. Needs a current comp'],
        ['1961 to 1968', 'Florentine CES', '$6,699 to $18,500', 'Sold, 2018 to 2021'],
        ['1969', 'Venetian returns, 165 shipped', '$12,599', 'Asking, on a natural example'],
      ]},
      p(`<p>Year, originality, and condition decide where a given guitar sits, more than the serial number does. Send photos through the <a href="/free-appraisal/">free appraisal</a> form and I will give you a present-tense range on the actual guitar.</p>`),
    ]},
    {type: 'photo-band', photos: [ph.s1938Front, ph.s1938Back], quote: 'Every photo on this page is a guitar that came through the shop.', attribution: 'Joe Dampt'},
    {type: 'section', id: 'quick-answer', nav: 'The Short Version', title: 'The Short Version', eyebrow: 'If You Only Read One Section', blocks: [
      {type: 'table', caption: 'Super 400 Quick Facts', columns: ['Question', 'Answer'], rows: [
        ['Introduced', 'Acoustic Super 400 in 1934, named for the $400 list. Super 400 CES in 1951.'],
        ['Built where', 'Kalamazoo, Michigan in the vintage years covered here.'],
        ['Body', '18 inch lower bout. Gibson Custom lists 18 x 21 3/4 x 3 3/8 inches. Carved spruce top, maple back and sides.'],
        ['Scale', '25 1/2 inches on Gibson Custom spec sheets and on a measured 1956 CES.'],
        ['Cutaway', 'Non-cutaway acoustic last appears in our 1955 shipping column. Venetian (rounded) into about 1960. Florentine (pointed) from 1960. Venetian returns about 1969.'],
        ['CES pickups', 'P-90s in 1951. Alnico V staple pickups from about 1953 until November 1957, when humbuckers start.'],
        ['Bridge', 'Tune-o-matic first appears on the Super 400 CES in 1953 on Gibson Custom’s history page. Some 1956 examples still left with a preset rosewood bridge.'],
        ['First year CES output', '2 sunburst Super 400CES shipped in 1951.'],
        ['The year to know', '1960, when the pointed Florentine cutaway lands on the Super 400 CES (same change as the L-5 CES, Byrdland, and ES-5 Switchmaster).'],
        ['The other year to know', '1969: 120 sunburst and 45 natural Super 400CES shipped, the peak in our 1951 to 1969 table.'],
        ['2026 value', 'Documented sold CES examples run about $7,400 to $18,500 depending on year and condition. Public asking often sits higher. See the value section for dated comps.'],
      ]},
    ]},
    {type: 'section', id: 'history', nav: 'Why 1934 Mattered', title: 'What The Super 400 Is And Why 1934 Mattered', eyebrow: 'The Acoustic Flagship', tone: 'dark', blocks: [
      p(`<p>Kalamazoo put the Super 400 at the top of the archtop line in 1934 and priced it at $400, which is how the model got the name. It was the largest production guitar Gibson had built, 18 inches across the lower bout, with a carved spruce top, maple back and sides, an ebony board, and gold hardware. Early examples used a hand-engraved tailpiece, a hand-engraved finger rest support, and an "L-5 Super" truss rod cover before the cover reading changed to Super 400.</p><p>Gibson Custom's Super 400 CES history page lists a 1939 update that still shows up on later guitars: enlarged upper bout, enlarged f-holes, a new tailpiece closer to the L-5, and a Venetian cutaway option. That cutaway acoustic is the Super 400 Premier in period language, later sold as the Super 400c (C for cutaway). Our shipping tables first split Super 400c as its own line in 1950 (14 sunburst, 7 natural).</p><p>Gibson paused Super 400 production during World War II. Our Kalamazoo shipping ledgers resume in 1948 with 64 sunburst and 27 natural acoustic Super 400s. The non-cutaway acoustic then shrinks fast: 2 sunburst and 1 natural in 1955, which is the last year that column appears. The cutaway acoustic Super 400c keeps shipping after that, into the 1970s.</p><p>The Super 400 sits one inch wider than the <a href="/post/gibson-l5-ces-value-guide/">L-5 CES</a>, which is a 17 inch carved archtop with block inlays and a flowerpot headstock. That one-inch gap, plus split-block fingerboard markers and a split-diamond headstock inlay, is how you tell the two flagships apart across a room.</p>`),
    ]},
    {type: 'section', id: 'ces-1951', nav: 'The CES In 1951', title: 'The Super 400 CES Arrives In 1951', eyebrow: 'Cutaway Electric Spanish', blocks: [
      p(`<p>Gibson introduced the Super 400 CES in 1951 as a cutaway electric with two pickups mounted in the carved top, individual volume and tone for each pickup, and a three-way toggle. CES is Cutaway Electric Spanish. Gibson Custom's page calls this the first dual-pickup production model in the Gibson line with that control layout. A few Super 400s had been special-ordered with P-90s before the CES existed.</p><p>Our shipping table for Super 400CES starts in 1951 at 2 sunburst and a blank natural column. 1952 is the first year natural CES numbers appear: 7 sunburst and 11 natural. That is still tiny next to the L-5CES the same years (31 sunburst and 8 natural in 1951). The electric Super 400 stayed a low-volume guitar for most of the 1950s and early 1960s, then jumped in 1968 and 1969.</p><p>Gibson Custom describes a slightly thicker CES top than the acoustic, built to cut feedback under amplification. Wikipedia repeats the thicker-top point. I haven't measured the shop examples against an acoustic Super 400 on the bench, so treat "slightly thicker" as the published spec, then measure yours if the distinction matters to a sale.</p><p>The CES never dropped out of the line the way the non-cutaway acoustic did in 1955. Our CES shipping table runs through 1969. Gibson Custom still builds a late-1950s-style Super 400 CES (Venetian cutaway, two humbuckers, 18 x 21 3/4 x 3 3/8 inches, 25 1/2 inch scale, five-piece maple neck with walnut center strips). Wikipedia states the full acoustic Super 400 is no longer in the catalog.</p>`),
      {type: 'photos', photos: [ph.s1957Front, ph.s1957Head]},
    ]},
    {type: 'section', id: 'evolution', nav: 'Year By Year', title: 'Year By Year: What Changed And When', eyebrow: 'Treat Every Date As A Window', tone: 'dark', blocks: [
      p(`<p>Treat every date as a window. Gibson used leftover parts, and mixed-spec guitars exist. Shipping numbers on this page come from our <a href="/post/gibson-shipping-totals-1948-1979/">Gibson shipping totals, 1948 to 1979</a>, and the full Super 400 tables follow this section.</p>`),
      {type: 'timeline', items: [
        {date: '1934 To 1939', title: 'Acoustic Flagship, Then A Cutaway Option', html: `<p id="thirties">1934: Super 400 acoustic, 18 inch lower bout, $400 list, gold hardware, split-diamond headstock, split-block board. Early truss rod covers can read L-5 Super.</p><p>1939: enlarged upper bout, enlarged f-holes, updated tailpiece, Venetian cutaway option (Premier / later Super 400c).</p>`},
        {date: '1948 To 1955', title: 'Postwar Acoustic, Then The Non-Cutaway Ends', html: `<p id="postwar">1948: shipping resumes, 64 sunburst and 27 natural Super 400s.</p><p>1950: Super 400c column opens at 14 sunburst and 7 natural.</p><p>1955: non-cutaway Super 400 ships 2 sunburst and 1 natural, then that column stops. Cutaway acoustic continues.</p>`},
        {date: '1951 To 1953', title: 'P-90 CES', html: `<p id="p90">1951: Super 400 CES introduced. 2 sunburst shipped. Two P-90s, two volumes, two tones, three-way toggle.</p><p>1952: first natural CES totals, 7 sunburst and 11 natural.</p><p>1953: Gibson Custom dates the Tune-o-matic's first appearance on the Super 400 CES to this year, and dates the Alnico pickup upgrade to about two years after the 1951 launch, with leftover P-90s used until stock ran out.</p>`},
        {date: '1953 To November 1957', title: 'Alnico V Staple Pickups', html: `<p id="alnico">Late 1953 into 1954, Gibson put the Alnico V "staple" pickup on the top archtops: Super 400 CES, L-5 CES, and the new Les Paul Custom. Rectangular pole pieces through a flat cover are the tell. Staples stay the CES pickup until November 1957, when humbuckers start. Our <a href="/post/gibson-paf-patent-number-pickup-guide/">PAF pickup guide</a> covers the humbucker that replaced them. Fretted Americana, citing Thomas A. Van Hoose, counts 126 sixth-model Super 400 CES guitars with Alnico V pickups from 1954 through mid 1958 (73 golden sunburst, 53 natural). That 126 includes leftover Alnico guitars after humbuckers started, not a staple era that runs past November 1957. It won't match our year-by-year shipping table, because 1954 to 1958 CES shipping adds to 152.</p><p>1956 list prices on a documented CES: $650 golden sunburst, $675 natural, plus $60 for the case (Fretted Americana). A 1956 example they described still had (or had replaced) a preset rosewood bridge, so don't assume every 1954 to 1956 CES wears a Tune-o-matic.</p>`},
        {date: 'November 1957 To 1960', title: 'Humbuckers, Still Venetian', html: `<p id="humbuckers">Gibson Custom dates humbuckers on the Super 400 CES to November 1957. Early CES humbuckers are <a href="/post/gibson-paf-patent-number-pickup-guide/">PAF</a> units under gold covers. Gold-cover PAF stock moved slowly on low-volume models, so a PAF sticker can show up later on a gold-hardware archtop than on a nickel Les Paul. You don't need to pull the covers to chase other authentication features. Photograph the guitar, the label, and the solder you can see, then send pictures.</p><p>Venetian (rounded) cutaway remains the CES shape through 1959 and into 1960.</p>`},
        {date: '1960 To 1968', title: 'Florentine Cutaway', html: `<p id="florentine">In 1960 Gibson pointed the cutaway on the Super 400 CES, the L-5 CES, the <a href="/post/gibson-byrdland-authentication-guide/">Byrdland</a>, the <a href="/post/gibson-es-5-switchmaster-history-value/">ES-5 Switchmaster</a>, and the ES-350T. Vintage Guitar magazine's Florentine article is the source for that family change. Rounded horns before this window, a sharp point after, with leftover bodies crossing the calendar.</p><p>1961 to 1969 serials on the headstock overlap, so the cutaway, pickups, pots, and FON do the dating work. See the <a href="#dating">dating section</a>.</p><p>1962: patent-number humbucker stickers begin replacing PAF decals in the Gibson line (late 1962). ABR-1 retaining wire appears around mid 1962 on Gibson electrics.</p><p>1965: Vintage Guitar dates a nut-width cut from 1 11/16 inches to 1 9/16 inches and a headstock-pitch change from 17 degrees to 14 degrees on Florentine archtops. Measure the nut. Some 1966 Super 400s were ordered with a wider nut (Vintage Guitar cites Wayne Carson's 1966 custom-order Super 400, serial 407757, closer to 1 10/16). One documented exception does not make 1 11/16 the 1966 default.</p><p>1968: CES shipping jumps to 52 sunburst and 11 natural.</p><p>Kenny Burrell's well-photographed 1964 Super 400 CES is a Florentine. Vintage Guitar notes that guitar had PAFs, a laminated back, and a factory refinish in a teardrop black and yellow sunburst. That is one documented 1964. I won't mark every 1964 CES as laminated or refinished off that one example.</p>`},
        {date: '1969 To The Custom Shop', title: 'Venetian Returns, Output Peaks, Then Norlin Tells', html: `<p id="nineteen-sixty-nine">1969: Super 400CES shipping hits 120 sunburst and 45 natural. The rounded Venetian cutaway returns around 1969 on this family, the same year the Byrdland and L-5 CES go back to Venetian. Look for a volute, a MADE IN USA stamp, and a three-piece neck as Norlin-era tells from about 1970 (see the serial guide). I don't have Super 400CES shipping totals after 1969 on our page, so I won't invent 1970s CES counts.</p><p>Thomas A. Van Hoose wrote that the Super 400 CES was Gibson's flagship until the Citation arrived in 1969 (quoted in Guitar Player). The Super 400 CES stayed in production after that. Gibson Custom's current recreation is the late-1950s Venetian, two-humbucker spec.</p>`},
      ]},
      {type: 'photos', photos: [ph.s1964Back, ph.s1969Front]},
    ]},
    {type: 'section', id: 'ces-shipping', nav: 'Shipping Totals', title: 'Super 400 And Super 400 CES Shipping Totals', eyebrow: 'From Our Kalamazoo Shipping Ledgers', blocks: [
      p(`<p>These are shipping totals from our <a href="/post/gibson-shipping-totals-1948-1979/">Gibson shipping totals</a> page. They are the ledger, not a promise that every guitar built that year is in the ledger.</p>`),
      {type: 'table', caption: 'Super 400CES Shipping Totals (1951 To 1969)', columns: ['Year', 'Sunburst', 'Natural'], rows: [
        ['Super 400CES 1951', '2', ''], ['Super 400CES 1952', '7', '11'], ['Super 400CES 1953', '16', '11'], ['Super 400CES 1954', '17', '6'], ['Super 400CES 1955', '5', '16'], ['Super 400CES 1956', '20', '19'], ['Super 400CES 1957', '24', '15'], ['Super 400CES 1958', '15', '15'], ['Super 400CES 1959', '22', '8'], ['Super 400CES 1960', '24', '7'], ['Super 400CES 1961', '30', '15'], ['Super 400CES 1962', '24', '16'], ['Super 400CES 1963', '29', '14'], ['Super 400CES 1964', '29', '13'], ['Super 400CES 1965', '31', '1'], ['Super 400CES 1966', '24', '4'], ['Super 400CES 1967', '28', '22'], ['Super 400CES 1968', '52', '11'], ['Super 400CES 1969', '120', '45'],
      ]},
      p(`<p id="acoustic-shipping">In the acoustic table, Super 400 is the non-cutaway column through 1955. Super 400c is the cutaway acoustic. From 1972 the table returns to a Super 400 heading without the c.</p>`),
      {type: 'table', caption: 'Acoustic Super 400 And Super 400c Shipping Totals (1948 To 1979)', columns: ['Year', 'Sunburst', 'Natural'], rows: [
        ['Super 400 1948', '64', '27'], ['Super 400 1949', '31', '13'], ['Super 400 1950', '12', '13'], ['Super 400 1951', '10', '8'], ['Super 400 1952', '19', '11'], ['Super 400 1953', '10', '1'], ['Super 400 1954', '6', '6'], ['Super 400 1955', '2', '1'],
        ['Super 400c 1950', '14', '7'], ['Super 400c 1951', '5', '17'], ['Super 400c 1952', '10', '7'], ['Super 400c 1953', '5', ''], ['Super 400c 1954', '17', '7'], ['Super 400c 1955', '6', '6'], ['Super 400c 1956', '11', '3'], ['Super 400c 1957', '11', '14'], ['Super 400c 1958', '11', '9'], ['Super 400c 1959', '16', ''], ['Super 400c 1960', '10', '9'], ['Super 400c 1961', '13', '6'], ['Super 400c 1962', '16', '5'], ['Super 400c 1963', '14', '9'], ['Super 400c 1964', '12', '2'], ['Super 400c 1965', '16', '4'], ['Super 400c 1966', '3', '2'], ['Super 400c 1967', '25', '3'], ['Super 400c 1968', '24', '3'], ['Super 400c 1969', '33', '22'], ['Super 400c 1970', '9', '4'], ['Super 400c 1971', '4', '5'],
        ['Super 400 1972', '5', '10'], ['Super 400 1973', '3', ''], ['Super 400 1974', '2', ''], ['Super 400 1975', '14', '8'], ['Super 400 1976', '15', '13'], ['Super 400 1977', '21', '13'], ['Super 400 1978', '12', '5'], ['Super 400 1979', '5', ''],
      ]},
    ]},
    {type: 'stat', figure: '768', title: 'Super 400CES Guitars Shipped, 1951 To 1969', html: `<p>Add the filled cells in the CES table and you get 768 Super 400CES guitars shipped from 1951 through 1969 (the 1951 natural cell is blank, so it is left out of that sum). 1965 natural is 1 guitar. 1969 is 165 guitars, more than 1951 through 1955 combined (91).</p>`, source: {label: 'Gibson Shipping Totals, 1948 To 1979', href: '/post/gibson-shipping-totals-1948-1979/'}},
    {type: 'section', id: 'dating', nav: 'How To Date One', title: 'How To Date A Super 400 Or Super 400 CES', eyebrow: 'Read The Guitar First', tone: 'dark', blocks: [
      p(`<p>Read the guitar first. Use the serial to confirm the decade. Our <a href="/how-to-read-gibson-serial-numbers/">How To Read Gibson Serial Numbers</a> decoder is the lookup. The short version for this model:</p>`),
      {type: 'timeline', items: [
        {date: 'Step 1', title: 'Decide Acoustic, Cutaway Acoustic, Or CES', html: `<p id="date-body">No pickup rings and no jack: acoustic Super 400 or Super 400c. Two pickup rings, four knobs, and a three-way: CES. A floating aftermarket pickup on an acoustic is a modification. Price it as an acoustic with extra holes, then look up the CES table only if the pickups are factory-mounted in the top.</p>`},
        {date: 'Step 2', title: 'Read The Cutaway', html: `<p id="date-cutaway">No cutaway: acoustic Super 400, and our table ends that version in 1955.</p><p>Rounded Venetian: 1939 to about 1960 on cutaway models, and again from about 1969.</p><p>Pointed Florentine: about 1960 through 1968, with 1960 to 1961 and 1968 to 1969 as overlap years.</p>`},
        {date: 'Step 3', title: 'Read The Pickups On A CES', html: `<p id="date-pickups">P-90 soapbar covers: 1951 into the Alnico change, with leftovers after.</p><p>Alnico V staple poles: about 1953 until November 1957, when humbuckers start. Mixed leftover P-90s and leftover staples exist around the change.</p><p>Gold-covered humbuckers: from November 1957. PAF stickers into the early 1960s (later possible on gold stock). Patent No. 2,737,842 stickers from late 1962. T-top construction from about 1965 to 1967. Leave the covers on. Send photos. The <a href="/post/gibson-paf-patent-number-pickup-guide/">PAF guide</a> is the pickup-level checklist.</p>`},
        {date: 'Step 4', title: 'Read The Label, FON, And Headstock Stamp', html: `<p id="date-serials">Hollow-body Super 400s carry an interior label, white oval into 1947, orange oval from 1947. A-prefix serials on those labels run 1947 to 1961. Example ranges from our decoder: 1951 is A 6597 to A 9420, 1957 is A 24756 to A 26820, 1960 is A 32286 to A 34645. A one-year miss between the A number and the features is normal.</p><p>Factory order numbers are ink-stamped on interior wood, visible through an f-hole. 1952 to 1961 prefix letters: Z 1952, Y 1953, X 1954, W 1955, V 1956, U 1957, T 1958, S 1959, R 1960, Q 1961. The FON is the batch-start year. The serial is closer to ship year. Both can be right and still differ by a year.</p><p>From 1961, a serial is also pressed into the back of the headstock. 1961 to 1969 numbers were reused. A 1960s Super 400 CES can't be dated from that stamp alone. Use cutaway, pickups, pot codes, and the FON.</p><p>Pot codes: CTS is 137, then year, then week. A pot stamped 137 64 42 was made by CTS in 1964, week 42. The guitar can't have been finished before that week. Centralab is 134.</p><p>1970 onward: MADE IN USA under the headstock serial. Volute on the back of the neck joint from about 1969 to 1970 into the early 1980s. 1975 to 1977: gold decal serials (99 prefix 1975, 00 prefix 1976, 06 prefix 1977). From 1977: eight-digit split-year system (first and fifth digits are the year).</p><p>Custom Shop carved-tops such as the Super 400 use that same split-year format, with the first digit reading 2 from year 2000 on, per our serial guide.</p>`},
        {date: 'Step 5', title: 'Measure The Nut And Sight The Headstock Pitch', html: `<p id="date-nut">1 11/16 inches points to 1964 and earlier on the Florentine-era rule Vintage Guitar published. 1 9/16 points to 1965 through 1969 on that same rule. 17 degree pitch is the earlier spec, 14 degrees from 1965. Measure both. A 1969 Venetian with a wide nut is the configuration the Byrdland family returned to that year. Confirm on the Super 400 in front of you rather than assuming the Byrdland nut chart copies over without a ruler.</p>`},
      ]},
    ]},
    {type: 'section', id: 'specs', nav: 'Specifications', title: 'Specifications', eyebrow: 'Classic CES Spec', blocks: [
      p(`<p>Classic CES spec, with the year windows from the dating section. Acoustic Super 400s share the body, neck, and trim, minus the pickups and onboard electronics.</p>`),
      htmlTable('Super 400 CES Specifications', ['Spec', 'Detail'], [
        ['Model names', 'Super 400 (acoustic, non-cutaway), Super 400c / Premier (acoustic cutaway), Super 400 CES (cutaway electric)'],
        ['List at intro', '$400 in 1934. 1956 CES: $650 sunburst, $675 natural, case $60'],
        ['Body width', '18 inch lower bout'],
        ['Body (Gibson Custom, current CES recreation)', '18 (W) x 21 3/4 (L) x 3 3/8 (D)'],
        ['Top', 'Carved spruce'],
        ['Back and sides', 'Figured maple'],
        ['Neck', 'Five-piece maple with walnut strips on the CES Gibson Custom describes. Scale 25 1/2 inches'],
        ['Fingerboard', 'Ebony, split-block pearl inlays, pointed extension, bound'],
        ['Headstock', 'Bound, pearl Gibson logo, pearl split-diamond inlay (five-piece on documented 1950s CES examples)'],
        ['Cutaway', 'None (non-cutaway acoustic to 1955). Venetian to about 1960 and from about 1969. Florentine about 1960 to 1968'],
        ['Pickups (CES)', 'Two P-90s (1951), Alnico V staples (about 1953 until November 1957), two gold-covered humbuckers from November 1957'],
        ['Controls (CES)', 'Two volume, two tone, three-way toggle'],
        ['Bridge', 'Preset rosewood into the mid 1950s on some. Tune-o-matic (ABR-1) from 1953 per Gibson Custom, on an ebony or rosewood base'],
        ['Tailpiece', 'Engraved Super 400 tailpiece, gold-plated on CES examples. Postwar examples can include a mechanical adjuster at the end of the tailpiece. That is a tailpiece part, separate from the six-position Varitone circuit on an <a href="/post/gibson-es-345-history-value/">ES-345</a>'],
        ['Tuners', 'Gold Kluson Sealfast with tulip buttons on vintage CES examples. Grovers are a common later swap'],
        ['Hardware plating', 'Gold on CES and on the high-trim acoustic'],
        ['Finishes in the shipping tables', 'Sunburst and natural. Other colors exist in shop photos and in later Custom Shop runs'],
        ['Case (typical vintage)', '1950s Lifton brown with pink or maroon lining. 1960s black with orange or gold lining'],
      ]),
    ]},
    {type: 'section', id: 'check', nav: 'Check Yours', title: 'How To Check Yours: Cutaway, Pickups, Label, And Hardware', eyebrow: 'An Originality Check, Not A Recipe', tone: 'dark', blocks: [
      p(`<p>Run this list on the guitar you already own. It is a check of originality, not a recipe for building a copy.</p>`),
      {type: 'cards', variant: 'condition', items: [
        {label: 'Check 1', title: 'Photograph The Label Through The Bass F-Hole', html: `<p>Model write-in should read Super 400, Super 400c, or S-400-CES / Super 400 CES. Match that number to the headstock stamp when both exist. A mismatch means a replaced label, a replaced neck, or both.</p>`},
        {label: 'Check 2', title: 'Photograph The FON', html: `<p>It is on the interior wood. Letter prefix 1952 to 1961 should agree with the features within a year.</p>`},
        {label: 'Check 3', title: 'Name The Cutaway Out Loud', html: `<p>Rounded, pointed, or none. Then see whether that shape exists in the claimed year.</p>`},
        {label: 'Check 4', title: 'Name The Pickups Without Opening Them', html: `<p>Soapbar, staple poles, or gold humbucker covers. Gold wear-through should show silvery nickel silver, not yellow brass.</p>`},
        {label: 'Check 5', title: 'Look At The Top Around The Pickups, Jack, And Tailpiece', html: `<p>Extra holes from a converted acoustic, a moved jack, or an added Bigsby are permanent. A factory CES has pickup routes in the carved top from new.</p>`},
        {label: 'Check 6', title: 'Check The Tuners', html: `<p>Kluson Sealfast housings and even aging across all six. Round Grover Rotomatics on a claimed 1950s CES are a swap unless you have paperwork.</p>`},
        {label: 'Check 7', title: 'Check The Bridge Base', html: `<p>A Super 400 CES ABR-1 sits on a base fitted to that top. A base that sits flat on a table was not carved to this guitar.</p>`},
        {label: 'Check 8', title: 'Blacklight The Finish', html: `<p>Do it if you can, or send the guitar to someone who can. Original nitro fluoresces in a way a later spray does not. Overspray in f-holes, around the binding, and in the neck joint is the usual refinish tell. A refinish is one of the largest deductions on a carved archtop.</p>`},
        {label: 'Check 9', title: 'Do Not Unsolder Pickup Covers', html: `<p>Undisturbed solder is evidence. Opening a PAF or patent-number pickup to "check the sticker" destroys the best evidence and the sealed premium. The <a href="/post/gibson-paf-patent-number-pickup-guide/">PAF guide</a> explains why.</p>`},
        {label: 'Check 10', title: 'Keep The Case And The Paper', html: `<p>A Lifton brown case with pink or maroon lining supports a 1950s date. A black case with orange lining supports a 1960s date. Hang tags and the original strings box travel with the guitar when you sell it.</p>`},
      ]},
      {type: 'callout', title: 'Red Flags I Actually Use', html: `<p>A Florentine body with a long Venetian-era pickguard, nickel or chrome hardware on a gold-spec CES, a pointed cutaway on a claimed 1956, staple pickups on a claimed 1964, a MADE IN USA stamp on a claimed 1963, a volute on a claimed 1959, a serial that only works if you ignore the cutaway.</p>`},
    ]},
    {type: 'section', id: 'versus', nav: 'Versus The L-5 CES', title: 'Super 400 CES Versus The L-5 CES', eyebrow: 'The 18 Inch Flagship And Its 17 Inch Sister', blocks: [
      p(`<p>The <a href="/post/gibson-l5-ces-value-guide/">L-5 CES</a> is the 17 inch sister, same pickup eras, same Venetian-to-Florentine-to-Venetian cutaway clock. The <a href="/post/gibson-byrdland-authentication-guide/">Byrdland</a> is the 17 inch thinline with a 23 1/2 inch scale, built for Billy Byrd and Hank Garland.</p>`),
      {type: 'table', caption: 'Super 400 CES And L-5 CES Side By Side', columns: ['Feature', 'Super 400 / Super 400 CES', 'L-5 CES'], rows: [
        ['Lower bout', '18 inches', '17 inches'],
        ['Scale', '25 1/2 inches', '25 1/2 inches on the L-5 CES spec sheet'],
        ['Fingerboard markers', 'Split blocks', 'Solid blocks'],
        ['Headstock inlay', 'Split diamond', 'Flowerpot (torch)'],
        ['Pickup path (CES)', 'P-90, Alnico V, then humbucker', 'Same path, same years'],
        ['1951 CES shipping', '2 sunburst', '31 sunburst, 8 natural'],
        ['1969 CES shipping', '120 sunburst, 45 natural', '170 sunburst, 55 natural'],
      ]},
      p(`<p>Short version: the Super 400 is the 18 inch guitar with split-block markers and a split-diamond headstock. The L-5 CES is the 17 inch guitar with solid blocks and a flowerpot inlay. I want both. The Super 400 CES is the one this page is for.</p>`),
    ]},
    {type: 'photo-band', photos: [ph.sThinline, ph.sBlack], quote: 'Leave the guitar as it sits. The as-found guitar is the one I can price.', attribution: 'Joe Dampt'},
    {type: 'section', id: 'value', nav: 'What One Is Worth', title: 'What A Vintage Super 400 Is Worth', eyebrow: 'Asking And Documented-Sold Ranges', blocks: [
      p(`<p>These are <strong>asking and documented-sold ranges</strong>, not a quote and not a promise yours will bring the top number. Asking prices on public sites run ahead of completed sales. Condition, originality, cutaway, pickup era, and finish move the figure more than the serial. A refinish, replaced pickups, a headstock repair, or extra top holes take the guitar out of the clean column and into a player-grade number. For how year-of-manufacture works across Gibson as a brand, see <a href="/post/how-the-year-of-manufacture-of-your-vintage-gibson-guitar-affects-its-price/">Vintage Gibson Guitar Value By Year</a>.</p><h3 id="comps">Documented Sold CES Comps (Reverb Price Guide Pages, Retrieved 2026)</h3><p>Reverb's Super 400CES 1954 to 1956 price-guide page lists completed sales of $5,780 (Very Good, December 20, 2019), $7,415 (Good, September 13, 2022), and $15,000 (Excellent, May 31, 2024).</p><p>Reverb's Super 400CES 1961 to 1968 page lists $6,699 (Very Good, September 20, 2018), $7,500 (Good, April 12, 2019), $10,500 (Excellent, April 5, 2019), and $18,500 (Excellent, July 16, 2021). A current asking example on that same product page was $19,500.</p><p>The broad guide range for 1934 to 1955 acoustic Super 400s is $5,650 to $18,900, spanning different years and conditions. Public asking on individual pre-war acoustics sits higher: a 1938 listed at $15,000 (Very Good), a 1939 with case at $18,990, a 1936 at $19,995 (Excellent). A 1942 Super 400 Premier was listed at $47,900 (Excellent) and a 1942 Premier Natural at $41,099. Those Premier numbers are asking, not sold.</p><p id="ranges">Use the table below as a map, then check current comps before you buy or sell. Clean, original, structurally sound, original finish.</p>`),
      {type: 'table', valueChart: true, caption: 'Dealer-Style Ranges I Would Start From In 2026', columns: ['What You Have', 'How I Would Talk About It', 'Anchors'], rows: [
        ['Pre-war acoustic Super 400, non-cutaway', 'Public asking on clean examples recently clustered around $14,000 to $18,000. The mixed 1934 to 1955 guide range is lower ($5,650 to $18,900), which is where played or problem guitars often land.', 'Reverb estimate plus 1936 / 1938 / 1939 askings cited above'],
        ['Pre-war Premier / cutaway acoustic', 'The broad Premier asking range is $21,150 to $27,000. Individual listing records above retain their actual advertised amounts; asking prices are not completed sales.', '1942 Premier listings'],
        ['Postwar acoustic Super 400 / Super 400c', 'Scarcer in some years than the CES (look at 1955: 3 non-cutaway acoustics shipped). Price off recent comps for that exact cutaway and year. I won’t invent a band.', 'Shipping table plus a photo appraisal'],
        ['1951 to 1953 P-90 CES', 'First-electric-year scarcity (2 shipped in 1951). I don’t have a dated sold comp in the Reverb extracts above for this exact window.', 'Shipping table. Get photos to me.'],
        ['1954 to 1956 Alnico CES', 'Reverb sold $7,415 (Good, 2022) to $15,000 (Excellent, May 2024).', 'Reverb 1954 to 1956 guide'],
        ['1957 to 1960 PAF Venetian CES', 'This is the window collectors chase. I don’t have a clean Reverb sold row for 1957 to 1960 in the extracts above, so I won’t invent one. Expect it to sit above the 1954 to 1956 Excellent $15,000 sold and in the neighborhood of the later $18,500 1961 to 1968 Excellent sold, then adjust for Venetian vs Florentine and for original PAFs.', 'Needs a current comp check'],
        ['1961 to 1968 Florentine CES', 'Reverb sold $6,699 to $18,500 (2018 to 2021). 2021 Excellent at $18,500 is the strongest dated sold I can cite.', 'Reverb 1961 to 1968 guide'],
        ['1969 CES', '165 shipped, the high-output year. Public asking examples in a 2026 guitar-list scrape included a 1969 natural at $12,599. That is asking.', 'Shipping peak plus asking, not sold'],
        ['1970s CES and later Custom Shop', 'Public asking examples included a 1974 at $13,619 and 1990s Custom Shop pieces around $9,900 to $14,139. Again, asking.', 'guitar-list / Reverb asks'],
      ]},
      {type: 'columns', items: [
        {title: 'What Moves The Number Up', html: `<ul id="moves-up"><li>Original PAF pair still in a 1957 to early-1960s CES, with undisturbed solder.</li><li>Natural finish in a low-shipping year (1965 CES natural: 1 shipped).</li><li>Original Lifton case and case candy.</li><li>Documented provenance (receipts, period photos, a named player). Kenny Burrell and Scotty Moore are the two Super 400 CES names the published sources above support (Burrell in Vintage Guitar, Scotty Moore's 1963 Florentine on the 1968 Elvis Comeback Special in Wikipedia).</li><li>First-year CES (2 shipped in 1951) and pre-war Premier cutaways.</li></ul>`},
        {title: 'What Takes The Number Down', html: `<ul id="deductions"><li><strong>Refinish.</strong> On vintage Gibsons I appraise, a refinish commonly cuts collector value by about 40 to 50 percent (see the <a href="/free-appraisal/">free appraisal</a> page and the sell-Gibson FAQ).</li><li><strong>Replaced pickups.</strong> On a PAF-era CES this is the hidden hit. Do not pull covers to prove it. Look at solder, leads, and routing.</li><li><strong>Headstock break or repair.</strong> Same 40 to 50 percent neighborhood on a Gibson, even when the repair is clean.</li><li><strong>Extra holes</strong> from a converted acoustic, an added jack, or a later Bigsby.</li><li><strong>Replacement tuners, bridge, tailpiece, or pickguard.</strong> Each one is smaller than a refinish. They add up.</li><li><strong>Narrow nut, 1965 to 1969</strong>, on player demand. Measure before you argue the year.</li></ul>`},
      ]},
      p(`<p>I don't guarantee a future price. I don't call a Super 400 an investment. Send photos and I will give you a present-tense range.</p>`),
      {type: 'cta', title: 'Get A Super 400 Appraisal', html: `<p>Send photos of the guitar as it sits, with the label, FON, pickups, and case, and I will give you a present-tense range on the actual guitar.</p>`, appraisalLabel: 'Free Appraisal', sellLabel: 'Sell My Gibson', sellHref: '/sell-my-gibson-guitar/'},
    ]},
    {type: 'section', id: 'shop', nav: 'Shop Examples', title: 'Shop Examples In These Photos', eyebrow: 'Guitars That Came Through The Shop', tone: 'archive', blocks: [
      p(`<p>Every photo on this page is a guitar that came through the shop.</p>`),
      {type: 'cards', variant: 'models', items: [
        {label: '1938', title: 'Super 400', html: `<p>Floating DeArmond pickup.</p>`},
        {label: '1957', title: 'Super 400 CES', html: `<p>Went back to the factory in the early 1960s for a refinish and a stereo conversion.</p>`},
        {label: '1964', title: 'Super 400 CES', html: `<p>Sharp Florentine cutaway.</p>`},
        {label: '1969', title: 'Super 400 Acoustic', html: `<p>Added Johnny Smith pickup.</p>`},
        {label: '2010s', title: 'Super 400 Thinline', html: `<p>Custom-ordered from Gibson Custom Shop, with engraved pickups.</p>`},
        {label: '1990s', title: 'Super 400', html: `<p>Black finish.</p>`},
      ]},
      {type: 'callout', title: 'Chet Atkins Super 4000', html: `<p>The certificate with one in our shop photos describes a limited run of 25 Chet Atkins Super 4000 guitars from Gibson Custom, Art, and Historic in Nashville. That is a related limited run, not a vintage Kalamazoo Super 400 CES.</p>`},
    ]},
    {type: 'section', id: 'keep-reading', nav: 'Keep Reading', title: 'Keep Reading', eyebrow: 'More On Gibson Carved-Tops', blocks: [
      p(`<ul><li><a href="/post/gibson-l5-ces-value-guide/">The Gibson L-5 CES: A Guide To Gibson's Top Archtop</a></li><li><a href="/post/gibson-byrdland-authentication-guide/">Gibson Byrdland: How To Date And Identify Any Example</a></li><li><a href="/post/gibson-paf-patent-number-pickup-guide/">Gibson PAF And Patent Number Pickups</a></li><li><a href="/post/gibson-shipping-totals-1948-1979/">Gibson Guitar Production Numbers: Shipping Totals (1948 To 1979)</a></li><li><a href="/post/how-the-year-of-manufacture-of-your-vintage-gibson-guitar-affects-its-price/">Vintage Gibson Guitar Value By Year</a></li><li><a href="/how-to-read-gibson-serial-numbers/">How To Read Gibson Serial Numbers</a></li><li><a href="/post/gibson-es-5-switchmaster-history-value/">The Gibson ES-5 And ES-5 Switchmaster</a></li></ul><p>For the wider family, my <a href="/vintage-gibson-value-guide/">vintage Gibson value guide</a> links the solidbody, ES, archtop and acoustic model comparisons.</p>`),
    ]},
  ],
  faqs: [
    {q: 'How Much Is A Vintage Gibson Super 400 CES Worth?', a: 'Documented Reverb sold comps in the extracts above run from $5,780 (a Very Good 1954 to 1956 in 2019) to $18,500 (an Excellent 1961 to 1968 in 2021). Asking prices cluster in the teens of thousands for many 1960s CES examples and can run much higher on pre-war Premier acoustics. Year, originality, and condition decide where yours sits. Send photos for a range on the actual guitar.'},
    {q: 'When Did Gibson Introduce The Super 400 And The Super 400 CES?', a: 'The acoustic Super 400 arrived in 1934 at a $400 list. The Super 400 CES arrived in 1951. Our shipping table shows 2 sunburst CES guitars that first year.'},
    {q: 'What Does CES Mean?', a: 'Cutaway Electric Spanish. Factory pickups in a cutaway Super 400, as opposed to an acoustic Super 400 or Super 400c.'},
    {q: 'How Do I Tell What Year My Super 400 Is?', a: 'Cutaway shape, pickup type, label, FON, pot codes, nut width, and headstock pitch first. Serial number second. 1960s headstock serials overlap. Use the <a href="/how-to-read-gibson-serial-numbers/">serial number guide</a>.'},
    {q: 'How Do I Tell A Super 400 From An L-5?', a: '18 inch body, split-block markers, and a split-diamond headstock on the Super 400. 17 inch body, solid blocks, and a flowerpot on the L-5. Full L-5 CES notes are in the <a href="/post/gibson-l5-ces-value-guide/">L-5 CES guide</a>.'},
    {q: 'Did The Super 400 CES Use P-90s, Staples, Or Humbuckers?', a: 'All three, in that order. P-90s from 1951, Alnico V staples from about 1953 until November 1957, then humbuckers. Mixed leftover stock exists.'},
    {q: 'When Did The Cutaway Go From Rounded To Pointed?', a: 'About 1960, the same year Gibson pointed the L-5 CES, Byrdland, and ES-5 Switchmaster. Rounded Venetian returns about 1969.'},
    {q: 'Is A 1969 Super 400 CES Less Collectible Because Gibson Shipped 165 Of Them?', a: 'It is the high-output year in our 1951 to 1969 CES table (120 sunburst, 45 natural). Collectors still want original examples. Price it as a 1969, not as a 1951.'},
    {q: 'Should I Open The Pickups To See If They Are PAFs?', a: 'No. Photograph the guitar and send the pictures. Opening the covers costs you the sealed-solder premium and risks the coil wire. Details are in the <a href="/post/gibson-paf-patent-number-pickup-guide/">PAF guide</a>.'},
    {q: 'My Super 400 Has Grovers. Is That Factory?', a: 'Vintage CES examples used gold Kluson Sealfast tuners. Grovers are a common later swap. Look for extra holes, mixed screw aging, and a finish shadow from the original housings.'},
    {q: 'Do You Want To Buy Super 400s?', a: 'Yes. The <a href="/sell-my-gibson-guitar/">Sell My Gibson Guitar</a> page lists Super 400, L-5, and ES-355 as models I especially want.'},
  ],
  closing: `<p id="sell">I buy Super 400s and Super 400 CES guitars nationwide out of Mesa, Arizona. I pay cash. I date the guitar from the features above, not from a serial chart alone. If we can't meet in person, I cover insured shipping and send the label.</p><p>Start with photos: front, back, headstock front and back, both f-holes (label and FON), pickups in the guitar, bridge, tailpiece, tuners, and the case. Use the <a href="/free-appraisal/">free appraisal</a> form, email <a href="mailto:joesvintageguitars94@gmail.com">joesvintageguitars94@gmail.com</a>, or call or text <a href="tel:+16029006635">(602) 900-6635</a>. The <a href="/sell-my-gibson-guitar/">Sell My Gibson Guitar</a> page is the process if you already know you want to sell.</p><p>Leave the guitar as it sits. Do not polish the nitro. Do not swap the tuners back to "look original" the week before you call. Do not open the pickups. The as-found guitar is the one I can price.</p><p>Joe's Vintage Guitars, 47 N Fraser Dr E, Mesa, AZ 85203.</p>`,
}];
