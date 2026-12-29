// All interface text, in four languages. Swahili and Lingala were written
// for this first version and still need review by native speakers.
export type Lang = 'sw' | 'fr' | 'ln' | 'en';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'sw', label: 'Kiswahili' },
  { code: 'fr', label: 'Français' },
  { code: 'ln', label: 'Lingála' },
  { code: 'en', label: 'English' },
];

type Text = Record<Lang, string>;
const T = {
  tagline: {
    en: 'Prepare your household before the water comes.',
    fr: "Préparez votre famille avant que l'eau n'arrive.",
    sw: 'Tayarisha familia yako kabla maji hayajafika.',
    ln: 'Bongisá libota na yo liboso mái eya.',
  },
  intro: {
    en: 'In three steps: the risk for your home, a place to go, and a plan your whole family knows.',
    fr: 'En trois étapes : le risque pour votre maison, un lieu où aller, et un plan que toute la famille connaît.',
    sw: 'Kwa hatua tatu: hatari kwa nyumba yako, mahali pa kwenda, na mpango ambao familia nzima inaujua.',
    ln: 'Na matambe misato: likama mpo na ndako na yo, esika ya kokende, mpe mwango oyo libota mobimba eyebi.',
  },
  start: { en: 'Start', fr: 'Commencer', sw: 'Anza', ln: 'Banda' },
  seePlan: { en: 'See our plan', fr: 'Voir notre plan', sw: 'Tazama mpango wetu', ln: 'Talá mwango na biso' },
  private: {
    en: 'Your plan and your papers stay on this phone. No account, no name sent.',
    fr: 'Votre plan et vos papiers restent sur ce téléphone. Pas de compte, aucun nom envoyé.',
    sw: 'Mpango wako na hati zako vinabaki kwenye simu hii. Hakuna akaunti, hakuna jina linalotumwa.',
    ln: 'Mwango na yo mpe mikanda na yo etikali na telefone oyo. Kɔnti te, nkombo moko te etindami.',
  },
  offline: {
    en: 'Works without a network once it has been opened.',
    fr: 'Fonctionne sans réseau une fois ouvert.',
    sw: 'Inafanya kazi bila mtandao baada ya kufunguliwa mara moja.',
    ln: 'Esalaka ata rezo ezali te, soki efungwami mbala moko.',
  },
  area: {
    en: 'This first version covers the town of Uvira.',
    fr: "Cette première version couvre la ville d'Uvira.",
    sw: 'Toleo hili la kwanza linahusu mji wa Uvira.',
    ln: 'Ebandeli oyo etali engumba Uvira.',
  },
  stepHome: { en: 'Home', fr: 'Maison', sw: 'Nyumba', ln: 'Ndako' },
  stepRisk: { en: 'Risk', fr: 'Risque', sw: 'Hatari', ln: 'Likama' },
  stepSafe: { en: 'Where to go', fr: 'Où aller', sw: 'Pa kwenda', ln: 'Esika' },
  stepPlan: { en: 'Plan', fr: 'Plan', sw: 'Mpango', ln: 'Mwango' },
  mapTitle: { en: 'Where is your home?', fr: 'Où se trouve votre maison ?', sw: 'Nyumba yako iko wapi?', ln: 'Ndako na yo ezali wapi?' },
  mapHint: {
    en: 'Touch the map at the place of your home.',
    fr: "Touchez la carte à l'endroit de votre maison.",
    sw: 'Gusa ramani mahali nyumba yako ilipo.',
    ln: 'Simbá karte na esika ndako na yo ezali.',
  },
  useLocation: { en: 'Use my position', fr: 'Utiliser ma position', sw: 'Tumia mahali nilipo', ln: 'Salelá esika nazali' },
  locFailed: {
    en: 'Position not available. Touch the map instead.',
    fr: 'Position indisponible. Touchez plutôt la carte.',
    sw: 'Mahali hapapatikani. Gusa ramani badala yake.',
    ln: 'Esika emonani te. Simbá nde karte.',
  },
  outside: {
    en: 'This place is outside Uvira. Choose a place in the town.',
    fr: "Cet endroit est hors d'Uvira. Choisissez un endroit dans la ville.",
    sw: 'Mahali hapa pako nje ya Uvira. Chagua mahali ndani ya mji.',
    ln: 'Esika oyo ezali libanda ya Uvira. Poná esika na kati ya engumba.',
  },
  next: { en: 'Continue', fr: 'Continuer', sw: 'Endelea', ln: 'Kobá' },
  back: { en: 'Back', fr: 'Retour', sw: 'Rudi', ln: 'Zongá' },
  riskTitle: { en: 'Risk for this home', fr: 'Risque pour cette maison', sw: 'Hatari kwa nyumba hii', ln: 'Likama mpo na ndako oyo' },
  flood: { en: 'Flood', fr: 'Inondation', sw: 'Mafuriko', ln: 'Mpela' },
  slide: { en: 'Landslide', fr: 'Glissement de terrain', sw: 'Maporomoko ya udongo', ln: 'Bokwei ya mabele' },
  high: { en: 'High', fr: 'Élevé', sw: 'Kubwa', ln: 'Monene' },
  medium: { en: 'Medium', fr: 'Moyen', sw: 'Ya kati', ln: 'Ya katikati' },
  none: { en: 'No sign on our map', fr: 'Aucun signe sur notre carte', sw: 'Hakuna dalili kwenye ramani yetu', ln: 'Elembo moko te na karte na biso' },
  riverNear: {
    en: 'A river or stream ({name}) is about {d} m away.',
    fr: 'Une rivière ou un ruisseau ({name}) passe à environ {d} m.',
    sw: 'Mto au kijito ({name}) kiko karibu mita {d}.',
    ln: 'Ebale to mwa mái ({name}) ezali pene, mɛtɛlɛ soki {d}.',
  },
  unnamed: { en: 'no name on the map', fr: 'sans nom sur la carte', sw: 'hauna jina kwenye ramani', ln: 'ezangi nkombo na karte' },
  noRiver: {
    en: 'No river or stream is drawn within 200 m.',
    fr: "Aucune rivière ni ruisseau n'est dessiné à moins de 200 m.",
    sw: 'Hakuna mto wala kijito kilichochorwa ndani ya mita 200.',
    ln: 'Ebale to mwa mái moko te ekomami na kati ya mɛtɛlɛ 200.',
  },
  lakeNear: {
    en: 'Lake Tanganyika is about {d} m away.',
    fr: 'Le lac Tanganyika est à environ {d} m.',
    sw: 'Ziwa Tanganyika liko karibu mita {d}.',
    ln: 'Laki Tanganyika ezali pene, mɛtɛlɛ soki {d}.',
  },
  slopeTxt: {
    en: 'The ground here slopes about {s}°.',
    fr: "Le terrain ici a une pente d'environ {s}°.",
    sw: 'Ardhi hapa ina mteremko wa karibu digrii {s}.',
    ln: 'Mabele awa etɛngami na degre soki {s}.',
  },
  steepAbove: {
    en: 'There is a steep slope just above.',
    fr: 'Il y a une forte pente juste au-dessus.',
    sw: 'Kuna mteremko mkali juu kidogo.',
    ln: 'Ngomba ya makasi ezali kaka likoló.',
  },
  caution: {
    en: 'This is an estimate from open maps, not a survey. "No sign" does not mean safe: water can come where no river is drawn.',
    fr: "Ceci est une estimation à partir de cartes ouvertes, pas une étude de terrain. « Aucun signe » ne veut pas dire sans danger : l'eau peut venir là où aucune rivière n'est dessinée.",
    sw: 'Haya ni makadirio kutoka ramani huria, si uchunguzi wa eneo. «Hakuna dalili» haimaanishi salama: maji yanaweza kuja mahali ambapo mto haujachorwa.',
    ln: 'Oyo ezali kaka botángi na karte ya polele, ezali boluki ya esika te. «Elembo moko te» elingi koloba te ete likama ezali te: mái ekoki koya epai ebale ekomami te.',
  },
  safeTitle: { en: 'Where to go', fr: 'Où aller', sw: 'Mahali pa kwenda', ln: 'Esika ya kokende' },
  safeHint: {
    en: 'These places are on higher or drier ground on our map. They have not been checked on the ground yet. Choose one your family knows.',
    fr: "Ces lieux sont sur un terrain plus haut ou plus sec sur notre carte. Ils n'ont pas encore été vérifiés sur le terrain. Choisissez-en un que votre famille connaît.",
    sw: 'Mahali hapa pako juu au pakavu zaidi kwenye ramani yetu. Bado hapajakaguliwa. Chagua pale familia yako inapopajua.',
    ln: 'Bisika oyo ezali likoló to ekauki na karte na biso. Etalami naino te na esika. Poná oyo libota na yo eyebi.',
  },
  noSafe: {
    en: 'No place found on our map near this home. Agree with your neighbours on high ground you know.',
    fr: 'Aucun lieu trouvé sur notre carte près de cette maison. Convenez avec vos voisins d’un terrain élevé que vous connaissez.',
    sw: 'Hakuna mahali palipopatikana kwenye ramani yetu karibu na nyumba hii. Kubalianeni na majirani mahali pa juu mnapopajua.',
    ln: 'Esika moko te emonani na karte na biso pene na ndako oyo. Bóyokana na bavwazɛ́ mpo na esika ya likoló boyebi.',
  },
  walk: {
    en: 'about {m} min on foot ({d} m)',
    fr: 'environ {m} min à pied ({d} m)',
    sw: 'karibu dakika {m} kwa miguu (mita {d})',
    ln: 'miniti soki {m} na makolo (mɛtɛlɛ {d})',
  },
  crosses: {
    en: 'The straight way crosses a river or goes downhill. Never cross moving water.',
    fr: 'Le chemin direct traverse une rivière ou descend. Ne traversez jamais une eau qui coule.',
    sw: 'Njia ya moja kwa moja inavuka mto au inashuka. Usivuke kamwe maji yanayotiririka.',
    ln: 'Nzela ya semba ekatisi ebale to ekiti. Kokatisa soki moke te mái oyo ezali kotiola.',
  },
  ownPlace: {
    en: 'Or write another high place your family knows',
    fr: 'Ou écrivez un autre lieu élevé que votre famille connaît',
    sw: 'Au andika mahali pengine pa juu ambapo familia yako inapajua',
    ln: 'To koma esika mosusu ya likoló oyo libota na yo eyebi',
  },
  choose: { en: 'Choose', fr: 'Choisir', sw: 'Chagua', ln: 'Poná' },
  chosen: { en: 'Chosen', fr: 'Choisi', sw: 'Pamechaguliwa', ln: 'Eponami' },
  kind_school: { en: 'School', fr: 'École', sw: 'Shule', ln: 'Eteyelo' },
  kind_place_of_worship: { en: 'Place of worship', fr: 'Lieu de culte', sw: 'Mahali pa ibada', ln: 'Ndako ya Nzambe' },
  kind_hospital: { en: 'Hospital', fr: 'Hôpital', sw: 'Hospitali', ln: 'Lopitalo' },
  kind_clinic: { en: 'Health centre', fr: 'Centre de santé', sw: 'Kituo cha afya', ln: 'Esika ya lisungi ya nzoto' },
  kind_community_centre: { en: 'Community hall', fr: 'Salle communautaire', sw: 'Ukumbi wa jamii', ln: 'Ndako ya lisangá' },
  planTitle: { en: 'Family plan', fr: 'Plan de la famille', sw: 'Mpango wa familia', ln: 'Mwango ya libota' },
  people: { en: 'How many people live here?', fr: 'Combien de personnes vivent ici ?', sw: 'Watu wangapi wanaishi hapa?', ln: 'Bato boni bafandaka awa?' },
  children: { en: 'Children under 5', fr: 'Enfants de moins de 5 ans', sw: 'Watoto chini ya miaka 5', ln: 'Bana ya nse ya mbula 5' },
  needHelp: {
    en: 'People who need help to walk',
    fr: "Personnes qui ont besoin d'aide pour marcher",
    sw: 'Watu wanaohitaji msaada kutembea',
    ln: 'Bato oyo basengeli na lisungi mpo na kotambola',
  },
  whoChildren: { en: 'Who takes the children?', fr: 'Qui prend les enfants ?', sw: 'Nani anachukua watoto?', ln: 'Nani akomema bana?' },
  whoHelp: {
    en: 'Who helps the person who cannot walk alone?',
    fr: 'Qui aide la personne qui ne peut pas marcher seule ?',
    sw: 'Nani anamsaidia asiyeweza kutembea peke yake?',
    ln: 'Nani akosunga moto oyo akoki kotambola ye moko te?',
  },
  whoPapers: {
    en: 'Who takes the papers and the money?',
    fr: "Qui prend les papiers et l'argent ?",
    sw: 'Nani anachukua hati na pesa?',
    ln: 'Nani akomema mikanda mpe mbongo?',
  },
  nameHint: { en: 'A first name is enough', fr: 'Un prénom suffit', sw: 'Jina la kwanza linatosha', ln: 'Nkombo ya liboso ekoki' },
  contact: {
    en: 'A relative to call, outside the neighbourhood',
    fr: 'Un proche à appeler, hors du quartier',
    sw: 'Ndugu wa kupigia simu, nje ya mtaa',
    ln: 'Ndeko ya kobenga, libanda ya kartye',
  },
  phone: { en: 'Phone number', fr: 'Numéro de téléphone', sw: 'Namba ya simu', ln: 'Nimero ya telefone' },
  bag: { en: 'The bag by the door', fr: 'Le sac près de la porte', sw: 'Mfuko karibu na mlango', ln: 'Saki pene na ekuke' },
  bag1: { en: 'Papers in a plastic bag', fr: 'Papiers dans un sachet plastique', sw: 'Hati ndani ya mfuko wa plastiki', ln: 'Mikanda na kati ya sashe' },
  bag2: { en: 'Drinking water', fr: 'Eau à boire', sw: 'Maji ya kunywa', ln: 'Mái ya komela' },
  bag3: { en: 'Charged phone and a torch', fr: 'Téléphone chargé et torche', sw: 'Simu yenye chaji na tochi', ln: 'Telefone etondi sharje mpe tɔrshi' },
  bag4: { en: 'Medicines', fr: 'Médicaments', sw: 'Dawa', ln: 'Nkisi' },
  bag5: { en: 'A little money', fr: "Un peu d'argent", sw: 'Pesa kidogo', ln: 'Mwa mbongo' },
  bag6: { en: 'A warm cloth for the children', fr: 'Un pagne chaud pour les enfants', sw: 'Nguo ya joto kwa watoto', ln: 'Elamba ya molunge mpo na bana' },
  save: { en: 'Save the plan', fr: 'Enregistrer le plan', sw: 'Hifadhi mpango', ln: 'Bombá mwango' },
  ourPlan: { en: 'Our plan', fr: 'Notre plan', sw: 'Mpango wetu', ln: 'Mwango na biso' },
  goTo: { en: 'We go to', fr: 'Nous allons à', sw: 'Tunakwenda', ln: 'Tokokende na' },
  notChosen: { en: 'Not chosen yet', fr: 'Pas encore choisi', sw: 'Bado hapajachaguliwa', ln: 'Eponami naino te' },
  leaveTitle: { en: 'Leave at once if', fr: 'Partez tout de suite si', sw: 'Ondokeni mara moja kama', ln: 'Bólongwa mbala moko soki' },
  leave1: {
    en: 'Heavy rain has lasted more than one hour',
    fr: "Une forte pluie dure depuis plus d'une heure",
    sw: 'Mvua kubwa imenyesha zaidi ya saa moja',
    ln: 'Mbula makasi enɔki koleka ngonga moko',
  },
  leave2: {
    en: 'The river changes colour or carries branches',
    fr: 'La rivière change de couleur ou charrie des branches',
    sw: 'Mto unabadilika rangi au unabeba matawi',
    ln: 'Ebale ebongoli langi to ezali komema bitape',
  },
  leave3: { en: 'Water enters the plot', fr: "L'eau entre dans la parcelle", sw: 'Maji yanaingia kwenye kiwanja', ln: 'Mái ekɔti na lopango' },
  leave4: {
    en: 'You hear a rumble from the hill, or the ground cracks',
    fr: 'Vous entendez un grondement venant de la colline, ou le sol se fissure',
    sw: 'Mnasikia ngurumo kutoka mlimani, au ardhi inapasuka',
    ln: 'Boyoki makelele euti na ngomba, to mabele epasuki',
  },
  leave5: {
    en: 'The authorities or an alert tell you to leave',
    fr: 'Les autorités ou une alerte vous disent de partir',
    sw: 'Viongozi au tahadhari wanawaambia muondoke',
    ln: 'Bakonzi to liyebisi balobi bólongwa',
  },
  roles: { en: 'Who does what', fr: 'Qui fait quoi', sw: 'Nani anafanya nini', ln: 'Nani asali nini' },
  takesChildren: { en: 'takes the children', fr: 'prend les enfants', sw: 'anachukua watoto', ln: 'akomema bana' },
  helps: { en: 'helps the person who cannot walk alone', fr: 'aide la personne qui ne peut pas marcher seule', sw: 'anamsaidia asiyeweza kutembea peke yake', ln: 'akosunga moto oyo akoki kotambola ye moko te' },
  takesPapers: { en: 'takes the papers and the money', fr: "prend les papiers et l'argent", sw: 'anachukua hati na pesa', ln: 'akomema mikanda mpe mbongo' },
  call: { en: 'We call', fr: 'Nous appelons', sw: 'Tunampigia simu', ln: 'Tokobenga' },
  print: { en: 'Print or save', fr: 'Imprimer ou enregistrer', sw: 'Chapisha au hifadhi', ln: 'Kobimisa to kobomba' },
  edit: { en: 'Change', fr: 'Modifier', sw: 'Badilisha', ln: 'Bongolá' },
  erase: { en: 'Erase everything', fr: 'Tout effacer', sw: 'Futa kila kitu', ln: 'Longolá nyonso' },
  eraseSure: { en: 'Touch again to erase', fr: 'Touchez encore pour effacer', sw: 'Gusa tena ili kufuta', ln: 'Simbá lisusu mpo na kolongola' },
  sources: {
    en: 'Map data © OpenStreetMap contributors. Elevation: NASA SRTM through Open Topo Data.',
    fr: 'Données cartographiques © contributeurs OpenStreetMap. Altitude : NASA SRTM via Open Topo Data.',
    sw: 'Data ya ramani © wachangiaji wa OpenStreetMap. Mwinuko: NASA SRTM kupitia Open Topo Data.',
    ln: 'Makambo ya karte © basungi ya OpenStreetMap. Bosanda: NASA SRTM na nzela ya Open Topo Data.',
  },
  listen: { en: 'Listen', fr: 'Écouter', sw: 'Sikiliza', ln: 'Yoká' },
  stopListen: { en: 'Stop', fr: 'Arrêter', sw: 'Simamisha', ln: 'Telemisá' },
  byCerc: { en: 'An application by CERC', fr: 'Une application de CERC', sw: 'Programu ya CERC', ln: 'Aplikasyo ya CERC' },
  eyebrow: {
    en: 'Uvira · Floods and landslides',
    fr: 'Uvira · Inondations et glissements de terrain',
    sw: 'Uvira · Mafuriko na maporomoko ya udongo',
    ln: 'Uvira · Mpela mpe bokwei ya mabele',
  },
  docsTitle: {
    en: 'Copies of your papers (optional)',
    fr: 'Copies de vos papiers (facultatif)',
    sw: 'Nakala za hati zenu (si lazima)',
    ln: 'Bakopi ya mikanda na bino (esengeli te)',
  },
  docsHint: {
    en: 'Photograph a paper to keep a copy on this phone. It is not sent anywhere. A copy does not replace the original.',
    fr: "Photographiez un papier pour en garder une copie sur ce téléphone. Elle n'est envoyée nulle part. Une copie ne remplace pas l'original.",
    sw: 'Piga picha ya hati ili kuhifadhi nakala kwenye simu hii. Haitumwi popote. Nakala haichukui nafasi ya hati halisi.',
    ln: 'Kanga foto ya mokanda mpo na kobomba kopi na telefone oyo. Etindami esika moko te. Kopi ekitanaka mokanda ya solo te.',
  },
  docsCount: {
    en: '{n} paper copies kept on this phone.',
    fr: '{n} copies de papiers gardées sur ce téléphone.',
    sw: 'Nakala {n} za hati zimehifadhiwa kwenye simu hii.',
    ln: 'Bakopi {n} ya mikanda ebombami na telefone oyo.',
  },
  docType: { en: 'Type of paper', fr: 'Type de papier', sw: 'Aina ya hati', ln: 'Lolenge ya mokanda' },
  addDoc: { en: 'Photograph a paper', fr: 'Photographier un papier', sw: 'Piga picha ya hati', ln: 'Kanga foto ya mokanda' },
  docFailed: {
    en: 'This photo could not be kept. Try again.',
    fr: "Cette photo n'a pas pu être gardée. Réessayez.",
    sw: 'Picha hii haikuweza kuhifadhiwa. Jaribu tena.',
    ln: 'Foto oyo ebombami te. Meká lisusu.',
  },
  remove: { en: 'Remove', fr: 'Supprimer', sw: 'Ondoa', ln: 'Longolá' },
  close: { en: 'Close', fr: 'Fermer', sw: 'Funga', ln: 'Kanga' },
  doc_birth: { en: 'Birth certificate', fr: 'Acte de naissance', sw: 'Cheti cha kuzaliwa', ln: 'Mokanda ya mbotama' },
  doc_diploma: { en: 'Diploma', fr: 'Diplôme', sw: 'Diploma', ln: 'Diplome' },
  doc_id: { en: 'Identity or voter card', fr: "Carte d'identité ou d'électeur", sw: 'Kitambulisho au kadi ya mpiga kura', ln: 'Karte ya bomoto to ya moponi' },
  doc_land: { en: 'Land or house title', fr: 'Titre de parcelle ou de maison', sw: 'Hati ya kiwanja au nyumba', ln: 'Mokanda ya lopango to ndako' },
  doc_health: { en: 'Health or vaccination card', fr: 'Carnet de santé ou de vaccination', sw: 'Kadi ya afya au chanjo', ln: 'Karte ya nzoto to ya mangwele' },
  doc_other: { en: 'Other paper', fr: 'Autre papier', sw: 'Hati nyingine', ln: 'Mokanda mosusu' },
  footPrivacy: { en: 'Your privacy', fr: 'Votre vie privée', sw: 'Faragha yako', ln: 'Sekele na yo' },
  footData: { en: 'Data and code', fr: 'Données et code', sw: 'Data na msimbo', ln: 'Makambo mpe code' },
  sourceCode: { en: 'Open source code (MIT licence)', fr: 'Code source ouvert (licence MIT)', sw: 'Msimbo huria (leseni ya MIT)', ln: 'Code ya polele (lisansi MIT)' },
  language: { en: 'Language', fr: 'Langue', sw: 'Lugha', ln: 'Lokota' },
} satisfies Record<string, Text>;

export type Key = keyof typeof T;

export function translator(lang: Lang) {
  return (key: Key, vars?: Record<string, string | number>) => {
    let s: string = T[key][lang];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}

export function firstLang(): Lang {
  const saved = localStorage.getItem('tahadhari.lang') as Lang | null;
  if (saved && LANGS.some((l) => l.code === saved)) return saved;
  const nav = (navigator.language || 'sw').slice(0, 2).toLowerCase();
  return (LANGS.find((l) => l.code === nav)?.code ?? 'sw') as Lang;
}
