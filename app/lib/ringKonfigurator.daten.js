// Daten und Fragenfluss des Ring-Konfigurators (ohne three.js, läuft auch serverseitig).
export const MATERIALS = {
  gelb:    { label:'Gelbgold',  bands:[[-1,1,'#F0C26A']] },
  weiss:   { label:'Weißgold',  bands:[[-1,1,'#E6E6E3']] },
  rose:    { label:'Roségold',  bands:[[-1,1,'#EDB296']] },
  platin:  { label:'Platin',    bands:[[-1,1,'#D2D4D8']] },
  bicolor: { label:'Bicolor',   bands:[[-1,-0.36,'#F0C26A'],[-0.36,0.36,'#E6E6E3'],[0.36,1,'#F0C26A']] },
  tricolor:{ label:'Tricolor',  bands:[[-1,-0.34,'#EDB296'],[-0.34,0.34,'#E6E6E3'],[0.34,1,'#F0C26A']] },
};
export const PROFILES = {
  schlicht:{ nOut:5,   nIn:4, milgrain:false, label:'Schlicht, flach' },
  modern:  { nOut:16,  nIn:6, milgrain:false, label:'Modern, kantig' },
  elegant: { nOut:2.4, nIn:4, milgrain:false, label:'Elegant, gewölbt' },
  vintage: { nOut:3,   nIn:4, milgrain:true,  label:'Vintage, Milgrain' },
};
export const ROUGH = { glanz:0.07, matt:0.38, hammer:0.1 };
export const SURF_LABEL = { glanz:'glänzend', matt:'matt', hammer:'gehämmert' };
export const STONE_D = { dezent:1.8, solitaer:2.8, reihe:1.35 };
export const STONE_LABEL = { dezent:'Brillant dezent', solitaer:'Brillant gut sichtbar', reihe:'5 kleine Brillanten' };
export const WIDTHS = { schmal:[4,3], mittel:[5,4], breit:[6,5] };

export const FLOW = [
  { id:'budget', q:'Welches Budget habt ihr für beide Ringe zusammen?',
    opts:[['Bis 800 €','800'],['800–1.000 €','1000'],['1.000–1.500 €','1500'],['1.500–2.000 €','2000'],['2.000–3.000 €','3000'],['Über 3.000 €','3000+']],
    react:()=> 'Notiert – das ist euer Rahmen. Oben seht ihr ein klassisches Paar als Ausgangspunkt.' },
  { id:'style', q:'Welcher Stil gefällt euch?',
    opts:[['Schlicht & zeitlos','schlicht'],['Modern & klar','modern'],['Elegant, gewölbt','elegant'],['Vintage / romantisch','vintage'],['Noch ganz offen','offen']],
    react:{ schlicht:'Flaches Profil, sanft gerundete Kanten – der Klassiker, der auch in 30 Jahren noch passt.',
            modern:'Kantiges Profil, klare Linien. Dreht die Ringe mal – die Kanten fangen das Licht.',
            elegant:'Gewölbtes Profil – wirkt am Finger schmaler und weicher.',
            vintage:'Gewölbt mit Milgrain – die feine Perlreihe an den Kanten.',
            offen:'Kein Problem. Ich zeige euch erstmal den Klassiker – oben könnt ihr jederzeit umschalten.' } },
  { id:'material', q:'Welches Material bevorzugt ihr?', swatch:true,
    opts:[['Gelbgold','gelb'],['Weißgold','weiss'],['Roségold','rose'],['Platin','platin'],['Bicolor','bicolor'],['Tricolor','tricolor'],['Zeigt mir alle','offen']],
    react:{ gelb:'Warm und klassisch – die Farbe kommt aus der Legierung selbst, da blättert nichts ab.',
            weiss:'Weißgold wird rhodiniert. Wird der Ton mit den Jahren wärmer, frischen wir ihn auf – über die Oberflächen-Garantie, ein Leben lang.',
            rose:'Roségold – der Kupferanteil macht den Ton. Steht besonders schön zu warmen Hauttönen.',
            platin:'Platin: schwer, dicht und von Natur aus weiß – muss nie rhodiniert werden.',
            bicolor:'Zwei Goldfarben in einem Ring – oben Gelb außen, Weiß in der Mitte.',
            tricolor:'Drei Farben, drei Bänder. Selten – und genau deshalb besonders.',
            offen:'Dann vergleicht selbst: Oben wechseln die Farben automatisch. Tippt unten im 3D-Fenster auf eine Farbe, um sie festzuhalten.' } },
  { id:'same', q:'Sollen eure Ringe gleich aussehen?',
    opts:[['Gleich, nur andere Breite','gleich'],['Ähnlich, aber unterschiedlich','aehnlich'],['Komplett unterschiedlich','unterschiedlich']],
    react:{ gleich:'Ein Paar wie aus einem Guss – nur die Breite passt sich der Hand an.',
            aehnlich:'Gleiche Farbe, etwas anderes Profil. Im Termin legen wir mehrere Varianten nebeneinander.',
            unterschiedlich:'Jeder trägt seinen eigenen Ring. Oben seht ihr eine mögliche Kombination.' } },
  { id:'stones', q:'Wie steht ihr zu Steinen?',
    opts:[['Ein Ring mit Stein, einer ohne','einer'],['Beide ohne','keine'],['Beide mit Stein','beide'],['Noch unentschlossen','offen']],
    react:{ einer:'Der klassische Weg: der schmalere Ring mit Brillant, der breitere ohne.',
            keine:'Puristisch. Dann zählt das Profil umso mehr.',
            beide:'Beim breiteren Ring setzen wir den Stein bündig ein – nichts hakt, nichts steht ab.',
            offen:'Probiert beides aus: Oben im 3D-Fenster gibt es den Schalter „Stein“.' } },
  { id:'stoneSize', when:S=>S.stones!=='keine', q:'Wie auffällig soll der Stein sein?',
    opts:[['Klein & dezent','dezent'],['Gut sichtbarer Brillant','solitaer'],['Mehrere kleine Brillanten','reihe'],['Noch offen','offen']],
    react:()=> 'Und egal welche Größe: Mit unserer Fassungs-Garantie sitzen die Steine fest – ein Leben lang.' },
  { id:'surface', q:'Welche Oberfläche gefällt euch?',
    opts:[['Glänzend & glatt','glanz'],['Matt / gebürstet','matt'],['Gehämmert','hammer'],['Noch offen','offen']],
    react:{ glanz:'Poliert. Kratzer aus dem Alltag sind normal – wir polieren sie kostenlos wieder auf.',
            matt:'Matt ist edel, glänzt aber mit der Zeit an den Kanten auf. Neu mattieren übernehmen wir – Oberflächen-Garantie.',
            hammer:'Gehämmert – jede Facette ein Schlag. Alltagsspuren fallen darauf kaum auf.',
            offen:'Ich lasse sie erstmal glänzend. Oben könnt ihr Glanz, Matt und Hammerschlag vergleichen.' } },
  { id:'width', q:'Wie breit dürfen die Ringe sein?',
    opts:[['Schmal (3–4 mm)','schmal'],['Mittel (4–5 mm)','mittel'],['Breit (5–6 mm)','breit'],['Noch offen','offen']],
    react:()=> 'Angepasst. Achtet oben mal auf die Proportionen – am Finger wirkt ein Ring meist breiter als in der Hand.' },
  { id:'size', q:'Kennt ihr eure Ringgrößen schon?',
    opts:[['Ja','ja'],['Nein, bitte messen','nein']],
    react:{ ja:'Super. Und falls sie sich irgendwann ändern: Ringgrößen-Garantie – wir passen die Ringe kostenlos an, ein Leben lang.',
            nein:'Messen wir im Termin. Und falls sich die Größe später ändert: Ringgrößen-Garantie – kostenlos anpassen, ein Leben lang.' } },
  { id:'engraving', q:'Wünscht ihr euch eine Gravur innen?',
    opts:[['Ja, Namen & Datum','ja'],['Nein','nein'],['Entscheiden wir später','spaeter']],
    react:{ ja:'Schön. Die Lasergravur machen wir in unserer Goldschmiede in Burgdorf.', nein:'Alles klar.', spaeter:'Kein Stress – das geht auch nach dem Kauf noch.' } },
  { id:'location', q:'Wo möchtet ihr eure Ringe anprobieren?',
    opts:[['Burgdorf','burgdorf'],['Großburgwedel','burgwedel'],['Egal – Hauptsache nah','egal']],
    react:null },
];

// Vorbelegung aus dem Lieblingsstück (useLieblingsring.ts): Antworten, die das gewählte Stück schon beantwortet.
// Diese Fragen überspringt der Chat; alles bleibt im 3D-Fenster umschaltbar. Der Anhänger ist kein Ring → keine Vorbelegung.
// Kordel und Farbsteine kann das 3D-Modell (noch) nicht zeigen – der Text sagt das ehrlich und nimmt die nächste Annäherung.
export const VORAUSWAHL = {
  ehering:  { S:{ style:'schlicht', stones:'keine' }, L:{ style:'Schlicht & zeitlos', stones:'Beide ohne' },
              text:'Ihr habt euch für den <b>klassischen Ehering</b> interessiert – schlicht, ohne Steine. Den habe ich oben schon für euch eingestellt.' },
  steine:   { S:{ style:'schlicht', stones:'einer', stoneSize:'reihe' }, L:{ style:'Schlicht & zeitlos', stones:'Ein Ring mit Stein, einer ohne', stoneSize:'Mehrere kleine Brillanten' },
              text:'Ihr habt euch für den <b>Ehering mit Steinen</b> interessiert. Oben seht ihr ihn mit einer Reihe Brillanten – der Partnerring bleibt schlicht.' },
  verlobung:{ S:{ style:'elegant', stones:'einer', stoneSize:'solitaer' }, L:{ style:'Elegant, gewölbt', stones:'Ein Ring mit Stein, einer ohne', stoneSize:'Gut sichtbarer Brillant' },
              text:'Ihr habt euch für den <b>Verlobungsring</b> interessiert. Oben seht ihr dazu ein Paar mit gut sichtbarem Brillanten – so passt alles zusammen.' },
  kordel:   { S:{ style:'vintage', stones:'einer', stoneSize:'solitaer' }, L:{ style:'Vintage / romantisch', stones:'Ein Ring mit Stein, einer ohne', stoneSize:'Gut sichtbarer Brillant' },
              text:'Ihr habt euch für den <b>Kordelring</b> interessiert. Die gekordelten Drähte zeigen wir euch im Termin am echten Stück – oben seht ihr die romantische Richtung mit Milgrain und Brillant.' },
  memoire:  { S:{ style:'elegant', stones:'einer', stoneSize:'reihe' }, L:{ style:'Elegant, gewölbt', stones:'Ein Ring mit Stein, einer ohne', stoneSize:'Mehrere kleine Brillanten' },
              text:'Ihr habt euch für den <b>Memoire-Ring</b> interessiert. Oben seht ihr ihn mit einer Steinreihe – Farbsteine wie Saphir oder Rubin legen wir euch im Termin dazu.' },
};

export const COMPARE_ORDER = ['gelb', 'weiss', 'rose', 'platin', 'bicolor']

// Zustand S (Antworten) -> was im 3D gezeigt wird
export function ansicht(S, vergleichIdx = null) {
  const style = (!S.style || S.style === 'offen') ? 'schlicht' : S.style
  let sA = style, sB = style
  if (S.same === 'aehnlich') sB = ({ schlicht: 'elegant', modern: 'schlicht', elegant: 'vintage', vintage: 'elegant' })[style]
  if (S.same === 'unterschiedlich') { sA = 'modern'; sB = style === 'modern' ? 'vintage' : (style === 'schlicht' ? 'elegant' : style) }
  const [wA, wB] = WIDTHS[S.width] || WIDTHS.mittel
  const st = S.stones || 'einer'
  const stonesA = st === 'beide', stonesB = st === 'einer' || st === 'beide' || st === 'offen'
  const stoneSize = (!S.stoneSize || S.stoneSize === 'offen') ? 'dezent' : S.stoneSize
  const surface = (!S.surface || S.surface === 'offen') ? 'glanz' : S.surface
  const mat = vergleichIdx !== null ? COMPARE_ORDER[vergleichIdx] : ((!S.material || S.material === 'offen') ? 'gelb' : S.material)
  return { sA, sB, wA, wB, stonesA, stonesB, stoneSize, surface, mat }
}
