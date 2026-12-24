/* GovLeaseAI demonstration engine.
   Everything here runs in the visitor's browser on made-up records.
   Scoring weights and thresholds are illustrative; they are not the production model. */
const GL = (() => {
const MAP = {"fill":"M780,466L783,476L787,486L795,500L806,514L805,517L807,522L812,529L820,544L822,549L823,554L824,575L822,574L821,580L822,583L822,587L819,589L820,586L807,590L805,588L805,585L801,578L793,574L792,575L785,563L780,559L781,555L780,552L780,556L778,557L769,546L766,543L771,533L765,530L764,532L767,534L765,537L762,533L762,527L764,517L761,512L762,510L759,505L755,505L750,500L746,498L745,495L743,494L740,491L732,487L727,487L726,492L723,492L716,497L712,498L714,501L710,499L707,500L708,497L706,494L696,488L689,486L681,486L664,490L658,492L659,490L656,488L655,482L653,482L652,490L646,489L644,491L636,490L627,494L625,495L619,499L619,501L624,502L626,498L628,501L627,507L623,508L623,510L626,513L632,514L635,518L634,522L632,520L629,524L631,519L624,516L620,515L613,521L608,515L601,523L598,520L590,517L592,516L590,513L588,514L584,508L579,509L579,506L574,508L575,511L571,513L565,512L554,508L548,508L541,510L535,511L522,517L527,513L522,514L524,509L518,511L517,514L520,515L520,519L523,519L517,523L510,530L492,539L480,548L475,555L470,566L470,574L473,587L470,576L470,569L472,560L480,546L489,541L489,540L484,542L482,540L482,544L477,547L474,553L469,552L473,556L469,564L467,563L465,566L469,566L468,576L469,583L472,588L471,592L474,593L474,595L467,597L464,593L461,593L452,592L447,589L443,588L440,585L434,584L431,574L428,570L427,564L428,559L425,556L420,552L419,548L412,541L410,534L406,526L405,522L398,513L394,511L390,506L386,506L378,505L373,503L372,505L366,505L364,510L361,517L357,522L353,521L348,517L337,511L330,504L328,498L328,492L325,487L325,483L323,480L316,475L312,470L309,468L306,463L302,460L299,454L296,452L264,448L263,458L247,456L208,450L172,429L142,412L145,407L99,402L98,398L99,388L97,382L92,376L86,370L82,369L83,367L82,362L76,362L70,357L69,354L65,349L59,348L55,345L49,344L46,340L49,335L48,333L50,328L46,325L47,321L43,315L42,313L37,300L35,296L36,289L40,286L38,281L35,281L31,274L33,271L32,267L33,261L35,261L35,266L38,270L39,265L36,262L36,257L39,256L38,253L33,260L29,255L26,253L28,250L27,243L24,240L20,229L22,227L21,219L24,216L24,209L22,202L18,197L19,193L27,184L28,179L31,173L32,166L30,164L33,160L31,157L32,149L34,146L33,140L43,126L45,121L53,103L54,99L57,92L61,81L62,75L64,74L64,69L65,71L71,70L66,69L64,65L66,60L70,59L66,57L67,55L71,54L67,51L67,43L68,34L66,30L66,23L70,20L77,27L81,28L90,33L95,33L95,38L92,43L97,39L95,46L92,52L96,52L96,47L98,42L102,38L101,31L98,25L101,27L102,21L99,19L100,14L115,19L140,25L184,36L198,39L233,46L265,52L303,57L340,62L377,66L404,68L445,70L479,71L511,71L511,62L516,64L518,73L520,77L531,79L532,81L536,80L540,78L548,80L551,82L553,87L555,84L558,84L559,86L563,87L566,91L571,90L577,86L578,89L588,88L592,91L596,91L590,94L582,98L573,106L570,109L559,119L560,121L563,121L568,120L576,115L580,116L577,123L580,120L585,123L591,120L594,117L601,116L613,106L619,101L624,100L622,102L615,112L616,117L619,112L624,112L628,114L633,121L644,121L652,115L662,114L665,112L670,111L670,118L676,118L679,116L683,115L684,121L682,123L686,124L687,126L690,126L690,124L693,124L694,128L685,127L681,129L676,127L674,131L671,128L663,127L661,130L657,132L653,131L650,135L645,139L648,134L644,135L643,138L638,140L632,153L632,156L629,157L626,166L628,166L633,159L636,157L638,151L642,148L641,152L639,155L635,165L635,174L633,176L632,181L633,185L631,195L632,201L634,206L634,212L634,217L637,222L640,230L642,231L647,231L652,228L655,224L659,216L660,205L659,198L652,184L654,180L652,175L655,168L655,160L657,159L657,155L661,154L664,148L665,151L664,156L666,158L668,153L667,146L670,143L674,142L670,138L675,133L681,135L685,135L687,138L697,140L701,147L699,149L702,154L702,162L699,166L699,169L695,171L694,177L699,180L705,171L710,168L713,169L715,172L719,186L722,191L721,200L719,202L719,199L716,199L715,207L712,210L713,213L708,222L718,225L719,224L726,227L733,223L738,223L742,218L748,213L756,209L768,200L776,192L778,189L780,186L777,182L775,176L784,172L796,170L800,172L802,171L809,169L813,167L817,162L819,161L819,158L817,154L819,152L815,150L815,146L820,141L822,138L829,128L832,124L858,118L874,114L886,111L887,105L891,102L895,103L894,99L897,99L895,96L900,86L898,83L898,76L900,74L899,67L906,48L909,48L910,51L912,52L917,49L923,46L930,50L937,74L939,80L945,80L946,87L949,90L952,88L957,95L955,99L953,99L950,106L947,104L944,110L941,110L941,113L939,114L937,110L935,111L937,115L936,118L935,115L932,114L931,110L930,114L929,120L930,123L921,129L920,132L918,131L915,134L915,137L913,138L913,142L911,143L910,150L909,155L911,159L914,158L909,166L917,171L922,178L925,177L929,175L928,171L931,177L925,180L920,183L918,179L915,185L913,186L909,188L911,183L910,182L907,181L908,188L908,191L902,193L893,197L885,198L882,203L874,208L874,211L877,208L882,208L883,207L891,204L895,200L900,202L896,206L886,213L872,219L869,216L869,217L867,221L871,222L872,225L873,237L870,247L867,251L865,257L863,259L863,254L859,254L852,250L849,246L849,246L850,244L849,249L853,252L855,258L860,263L861,263L864,270L863,280L861,284L858,288L859,292L857,301L855,304L853,301L853,292L855,284L852,285L851,282L848,276L848,279L846,279L841,274L842,271L846,271L840,268L842,266L841,264L839,266L839,259L842,252L839,254L837,254L836,259L838,263L836,269L838,274L841,277L840,279L844,284L838,281L835,282L830,278L827,280L825,278L827,274L825,279L826,281L830,279L832,283L838,283L840,285L846,287L846,293L842,295L846,295L848,300L845,299L846,303L849,305L847,309L840,305L846,310L849,308L855,308L859,316L866,328L864,328L860,319L856,317L862,325L859,323L857,326L851,330L847,330L847,333L856,330L859,330L860,336L860,330L863,329L866,335L860,344L852,345L843,343L854,347L850,356L855,353L859,354L856,360L862,350L863,350L856,361L851,361L844,365L838,370L834,377L833,384L829,383L823,386L820,388L816,392L813,399L814,404L811,408L808,408L807,411L803,415L801,419L792,424L793,427L790,429L786,435L787,436L783,442L781,451L781,454L778,460L780,461ZM616,351L615,352L616,351ZM794,604L795,602L800,598L805,600L796,604ZM918,188L921,184L925,187ZM50,355L54,355L55,358L52,358ZM601,92L610,86L614,84L610,89L603,93ZM95,31L99,28L99,31L97,33ZM91,21L96,20L98,22L96,27L92,24ZM577,511L580,511L583,512L580,514Z","inner":"M646,489L642,455L644,386L642,384L642,384L666,382L689,380L702,427L710,440L707,443L706,450L709,457L708,465L711,469L694,471L661,474L660,477L665,481L665,485L666,486L664,490M145,407L149,407L151,404L150,401L147,400L148,392L152,389L154,380L157,377L163,374L160,370L158,363L156,359L157,356L159,353L158,345L160,331L167,331L170,335L173,331L176,313L203,318L239,324L265,328L247,456M711,469L714,475L766,471L767,476L770,476L769,466L770,465L775,466L780,466M689,380L713,377L735,374L732,379L732,382L738,385L741,385L744,391L748,396L755,400L756,402L762,406L766,412L771,414L774,423L777,424L781,430L781,433L786,435M652,228L686,224L686,225L688,247L693,284L691,286L694,292L688,295L683,295L684,298L681,301L680,304L677,305L676,312L674,313L669,309L666,312L666,314L662,315L661,313L657,316L655,319L651,316L647,315L639,320L638,317L642,309L647,298L646,293L643,288L645,284L640,230M394,272L422,273L465,275L510,275L512,277L516,278L516,281L514,286L519,293L522,295L523,344L489,344L459,344L433,343L390,341M910,150L905,145L895,114L891,102M910,182L908,181L905,176L899,178L899,178L871,184L871,183L871,168L884,165L903,161L906,156L909,155M913,186L911,183M560,121L556,122L556,136L551,139L548,144L548,147L551,150L550,154L550,162L549,166L554,170L557,170L559,173L564,175L565,178L570,182L572,182L576,187L576,193L549,194L516,195L491,195L491,154L487,152L484,147L489,142L489,140L489,131L486,123L485,102L481,89L481,81L481,78L479,71M850,244L851,241L855,239L855,237L861,231L854,226L850,221L852,216L850,214L855,204L870,209L869,216M713,377L713,371L717,369L717,366L721,363L726,362L733,356L735,356L738,350L740,348L741,351L747,345L751,346L752,341L755,338L756,334L780,331L812,326L840,320L859,316M823,386L798,368L778,371L777,369L772,365L749,367L746,368L735,374M489,140L460,139L443,139L412,137L371,134L377,66M523,344L523,355L527,381L526,421L520,418L517,416L512,413L511,415L506,414L501,416L499,415L493,418L492,420L485,415L484,417L481,414L476,419L475,414L472,417L467,413L463,416L462,413L454,409L452,411L450,409L447,409L443,407L439,407L438,404L435,401L435,403L429,403L426,399L424,398L426,354L396,352L372,351L372,339M768,200L769,206L800,201L841,192L843,195L847,197L850,202L855,204M851,241L847,242L845,245L816,251L782,257L765,260L761,239L756,209M491,195L488,195L488,200L491,204L488,212L491,218L488,218L487,215L476,210L467,210L466,212L457,207L457,206L434,205L404,204L365,201L369,156L371,134M526,421L529,423L535,423L535,435L535,458L540,463L540,467L542,469L545,476L546,484L542,490L543,502L539,507L541,510M296,452L294,449L295,447L339,451L363,453L365,430L367,408L371,351L372,351M365,201L361,247M277,237L301,240L333,244L361,247L395,249L394,272L390,341L372,339L349,338L315,334L265,328L268,302L268,299L277,237L244,232L247,210L256,154L258,142L263,143L298,148L339,153L369,156M899,178L902,191L902,193M874,208L872,206L876,203L874,201L871,184M510,275L508,274L507,270L505,268L502,262L521,262L545,261L571,260L576,265L575,268L576,273L578,280L584,286L590,290L591,297L595,296L601,298L600,303L598,309L598,313L606,321L607,320L614,326L615,332L614,333L619,340L621,340L620,349L617,349L617,351L616,351M615,352L615,354L612,358L614,360L612,363L600,364L605,357L604,352L586,353L550,355L523,355M782,257L784,269L787,266L790,261L792,262L794,257L800,258L805,253L811,256L814,260L813,265L803,259L803,266L797,277L794,275L790,286L784,283L784,287L780,294L780,297L776,305L777,309L773,310L767,315L761,318L758,316L755,320L750,319L747,313L741,311L734,302L733,295L738,293L740,290L739,285L741,280L744,283L746,281L745,278L746,273L750,269L754,269L758,263L760,256L759,252L761,247L759,241L761,239M576,265L577,259L581,258L584,252L584,248L581,245L582,241L588,239L593,236L594,233L596,231L596,224L592,222L587,215L618,214L634,212M639,320L637,323L639,327L632,330L634,335L632,337L624,334L621,338L621,340M612,363L613,367L608,369L610,372L607,374L605,378L607,383L603,387L604,389L598,393L599,400L595,402L593,409L590,411L592,415L589,415L590,418L588,420L591,430L589,433L569,434L535,435M33,160L84,175L100,179L83,246L157,356M864,270L853,273L845,245M576,193L577,196L579,199L577,202L580,211L586,212L587,215M502,262L500,259L501,255L499,245L499,242L496,240L497,234L494,230L491,218M693,284L699,283L701,285L704,290L710,290L714,293L716,291L721,292L727,288L728,292L733,295M747,313L741,320L735,325L733,330L730,332L729,334L720,339L720,339L704,341L692,341L681,343L672,343L645,346L641,345L641,350L617,351M863,280L855,284M827,274L828,270M826,267L827,265L830,267L828,270L826,267L818,264L819,262L814,260M708,222L686,225M632,153L630,151L631,148L627,147L628,140L622,137L623,135L612,134L607,131L590,128L588,124L585,123M603,387L642,384M625,495L622,493L621,489L618,485L619,477L583,479L584,478L582,473L585,473L584,467L586,466L587,461L593,453L590,451L595,448L591,445L593,442L590,441L591,436L589,433M256,154L253,148L250,148L250,151L243,150L239,150L237,148L235,151L228,149L227,152L225,149L224,142L219,139L220,134L219,132L215,118L208,123L205,120L206,115L209,114L208,109L213,96L209,96L205,90L205,88L201,80L195,74L197,69L193,62L198,39M884,165L882,163L882,158L881,146L883,133L882,128L885,126L888,122L886,117L886,111M858,118L859,127L862,134L861,140L864,145L864,149L867,150L871,168M71,70L74,74L77,74L80,80L79,87L86,91L94,90L98,91L103,93L103,95L112,94L118,96L123,95L136,96L139,95L171,102L172,107L175,109L176,112L167,124L164,129L162,130L157,137L158,140L162,143L158,150L149,191L122,185L100,179M720,339L756,334M176,313L198,201L200,202L247,210M184,36L171,92L171,98L171,102M198,201L160,193L149,191"};
const SITES = [
  {"id":"hood","name":"Fort Hood","org":"Army","state":"TX","lat":31.13,"lng":-97.78,"x":463.6,"y":477.8,"alias":["fort hood","killeen","hood"]},
  {"id":"bliss","name":"Fort Bliss","org":"Army","state":"TX","lat":31.81,"lng":-106.42,"x":298.4,"y":451.7,"alias":["fort bliss","bliss","el paso"]},
  {"id":"sill","name":"Fort Sill","org":"Army","state":"OK","lat":34.65,"lng":-98.4,"x":453.6,"y":397.2,"alias":["fort sill","sill","lawton"]},
  {"id":"polk","name":"Fort Polk","org":"Army","state":"LA","lat":31.05,"lng":-93.2,"x":552.3,"y":479.2,"alias":["fort polk","polk","louisiana"]},
  {"id":"lejeune","name":"Camp Lejeune","org":"Marine Corps","state":"NC","lat":34.62,"lng":-77.35,"x":841.2,"y":364.7,"alias":["lejeune","north carolina"]},
  {"id":"pendleton","name":"Camp Pendleton","org":"Marine Corps","state":"CA","lat":33.3,"lng":-117.35,"x":99.2,"y":383.7,"alias":["pendleton","oceanside","california"]},
  {"id":"norfolk","name":"Naval Station Norfolk","org":"Navy","state":"VA","lat":36.95,"lng":-76.33,"x":848.7,"y":308.7,"alias":["norfolk","virginia"]},
  {"id":"ellsworth","name":"Ellsworth AFB","org":"Air Force","state":"SD","lat":44.15,"lng":-103.1,"x":382.9,"y":176.2,"alias":["ellsworth","rapid city","south dakota"]},
  {"id":"cesw","name":"USACE Fort Worth District","org":"USACE","state":"TX","lat":32.75,"lng":-97.33,"x":472.8,"y":441,"alias":["fort worth","dallas"]},
  {"id":"jsc","name":"NASA Johnson Space Center","org":"NASA","state":"TX","lat":29.55,"lng":-95.09,"x":516,"y":514,"alias":["johnson","jsc","houston","clear lake"]},
  {"id":"tvhs","name":"VA Tennessee Valley","org":"VA","state":"TN","lat":35.85,"lng":-86.39,"x":672.9,"y":361.5,"alias":["tennessee","nashville","murfreesboro"]},
  {"id":"srs","name":"DOE Savannah River Site","org":"DOE","state":"SC","lat":33.3,"lng":-81.7,"x":766.4,"y":408.4,"alias":["savannah river","aiken","south carolina","srs"]},
  {"id":"usfs","name":"USDA Forest Service, Atlanta","org":"USDA","state":"GA","lat":33.75,"lng":-84.39,"x":714.9,"y":405.1,"alias":["forest service","atlanta","georgia"]}
];

const TYPES = [
  {id:'gen',  name:'500 kW generator set',        short:'Generator set',   fsc:'6115', cost:235000, kin:[], words:['generator','genset','generator set','power unit']},
  {id:'exc',  name:'22-ton hydraulic excavator',  short:'Excavator',       fsc:'3805', cost:310000, kin:['bho'], words:['excavator','trackhoe','digger']},
  {id:'doz',  name:'Medium crawler dozer',        short:'Dozer',           fsc:'2410', cost:365000, kin:[], words:['dozer','bulldozer','crawler']},
  {id:'grd',  name:'Motor grader',                short:'Motor grader',    fsc:'3805', cost:340000, kin:[], words:['grader']},
  {id:'ldr',  name:'Wheel loader',                short:'Wheel loader',    fsc:'3805', cost:265000, kin:['bho'], words:['wheel loader','front loader','loader']},
  {id:'bho',  name:'Backhoe loader',              short:'Backhoe loader',  fsc:'2420', cost:125000, kin:['ldr'], words:['backhoe']},
  {id:'skd',  name:'Skid steer loader',           short:'Skid steer',      fsc:'3805', cost:72000,  kin:[], words:['skid steer','skidsteer']},
  {id:'fkl',  name:'10K rough-terrain forklift',  short:'Forklift',        fsc:'3930', cost:168000, kin:[], words:['forklift','fork lift','lift truck']}
];
const SOURCES = {Army:'GCSS-Army extract','Marine Corps':'DPAS extract',Navy:'DPAS extract','Air Force':'DPAS extract',
  USACE:'Property system extract',NASA:'Property system extract',VA:'Property system extract',DOE:'Property system extract',USDA:'Property system extract'};
const site = id => SITES.find(s => s.id === id), type = id => TYPES.find(t => t.id === id);

const rng = s => () => (s = s * 16807 % 2147483647, (s - 1) / 2147483646);
const ASSETS = (() => {
  const r = rng(4117), out = []; let n = 1000;
  for (const s of SITES) {
    const count = 8 + Math.floor(r() * 7);
    for (let i = 0; i < count; i++) {
      const t = TYPES[Math.floor(r() * TYPES.length)], v = r();
      const status = v < .4 ? 'In use' : v < .78 ? 'Idle' : v < .9 ? 'In maintenance' : 'Reserved';
      const idle = status === 'Idle' ? 18 + Math.floor(r() * 190) : 0; const cond = r() > .2 ? 'Good' : 'Fair';
      out.push({id: 'GL-' + (++n), type: t.id, site: s.id, status, idle, cond,
        hours: 400 + Math.floor(r() * 6200), util: status === 'In use' ? 45 + Math.floor(r() * 50) : Math.floor(r() * 18),
        quality: 62 + Math.floor(r() * 37)});
    }
  }
  return out;
})();
/* How well each lending site has documented and cared for equipment on past transfers (0 to 1). */
const CARE = {hood:.94,bliss:.91,sill:.96,polk:.84,lejeune:.93,pendleton:.88,norfolk:.95,ellsworth:.97,cesw:.96,jsc:.95,tvhs:.9,srs:.92,usfs:.86};

const REQUESTS = [
  ['gen','jsc','High','Backup power for a mission support building'],
  ['doz','bliss','High','Range road and berm work'],
  ['exc','hood','High','Drainage repair'],
  ['ldr','lejeune','Medium','Storm debris removal'],
  ['gen','polk','High','Training area power'],
  ['fkl','srs','Medium','Waste container handling'],
  ['grd','norfolk','Medium','Laydown yard grading'],
  ['bho','tvhs','Low','Utility trenching'],
  ['skd','cesw','Low','Lot maintenance'],
  ['exc','usfs','Medium','Forest road culverts']
].map((q, i) => ({id: 'DEMO-PR-' + (2041 + i), type: q[0], site: q[1], urgency: q[2], purpose: q[3], cost: type(q[0]).cost}));

function miles(a, b) {
  const p = site(a), q = site(b), k = Math.PI / 180, dy = (q.lat - p.lat) * k, dx = (q.lng - p.lng) * k;
  const h = Math.sin(dy / 2) ** 2 + Math.cos(p.lat * k) * Math.cos(q.lat * k) * Math.sin(dx / 2) ** 2;
  return Math.round(3959 * 2 * Math.asin(Math.sqrt(h)) * 1.17); /* road factor */
}
const haul = mi => Math.round((2400 + mi * 7) / 50) * 50; /* illustrative heavy-haul freight */

const FACTORS = [
  {k:'sim', name:'Similarity',        why:'Is it the same class of equipment?'},
  {k:'near',name:'Distance',          why:'How far does it have to travel?'},
  {k:'free',name:'Availability',      why:'How long has it sat idle?'},
  {k:'val', name:'Value',             why:'How much would a new one cost, after freight?'},
  {k:'care',name:'Condition history', why:'How reliable are this site\'s past transfers?'}
];
/* Demonstration weights. Declining a match shifts them, which is the learning loop. */
const START = {sim:1, near:1, free:1, val:1, care:1};
let weights = {...START}; const siteTrust = {};
const learned = () => FACTORS.filter(f => Math.abs(weights[f.k] - 1) > .01).map(f => f.k);
function learn(reason, siteId) {
  if (reason === 'far') weights.near = Math.min(3, weights.near + .6);
  if (reason === 'spec') weights.sim = Math.min(3, weights.sim + .6);
  if (reason === 'cond') { weights.care = Math.min(3, weights.care + .6); siteTrust[siteId] = (siteTrust[siteId] || 0) + .12; }
  if (reason === 'need') weights.free = Math.min(3, weights.free + .6);
}
function unlearn() { weights = {...START}; for (const k in siteTrust) delete siteTrust[k]; }

const FLOOR = 70; /* below this, nothing is flagged */
function score(req, a) {
  const t = type(req.type), same = a.type === req.type, kin = t.kin.includes(a.type);
  if (!same && !kin) return null;
  const mi = miles(a.site, req.site), freight = haul(mi), avoided = req.cost - freight;
  if (avoided <= 0) return null;
  const f = {sim: same ? 1 : .55, near: Math.max(.04, 1 - mi / 2600), free: Math.min(1, .25 + a.idle / 160),
    val: Math.min(1, avoided / 300000), care: Math.max(.2, CARE[a.site] - (a.cond === 'Fair' ? .22 : 0) - (siteTrust[a.site] || 0))};
  let sum = 0, w = 0; for (const x of FACTORS) { sum += f[x.k] * weights[x.k]; w += weights[x.k]; }
  const total = sum / w * (.8 + .2 * a.quality / 100);
  return {asset: a, req, f, mi, freight, avoided, same, total: Math.round(total * 100), cross: site(a.site).org !== site(req.site).org};
}
function matches(req, skip = new Set()) {
  return ASSETS.filter(a => a.status === 'Idle' && a.site !== req.site && !skip.has(req.id + a.id))
    .map(a => score(req, a)).filter(m => m && m.total >= FLOOR).sort((x, y) => y.total - x.total);
}

/* Plain-language search. It filters records. It never scores a match or approves anything. */
function ask(q) {
  const s = ' ' + q.toLowerCase().replace(/[?,.!]/g, ' ').replace(/\s+/g, ' ') + ' ', f = {};
  const t = TYPES.flatMap(t => t.words.map(w => [w, t.id])).sort((a, b) => b[0].length - a[0].length).find(([w]) => s.includes(w)); if (t) f.type = t[1];
  if (/ idle | sitting | unused | parked /.test(s)) f.status = 'Idle'; else if (/ in use | active /.test(s)) f.status = 'In use';
  else if (/ maintenance | shop | repair /.test(s)) f.status = 'In maintenance'; else if (/ reserved /.test(s)) f.status = 'Reserved';
  const d = s.match(/(?:more than|over|at least|longer than|past) (\d+) days?/) || s.match(/(\d+)\+ ?days?/); if (d) { f.days = +d[1]; f.status = 'Idle'; }
  if (/ fair | worn /.test(s)) f.cond = 'Fair'; else if (/ good /.test(s)) f.cond = 'Good';
  const near = s.match(/within (\d+) ?(?:mi|miles)/); const st = SITES.find(x => x.alias.some(a => s.includes(a)));
  if (st && (near || / near | around | close to /.test(s))) { f.near = st.id; f.radius = near ? +near[1] : 500; } else if (st) f.site = st.id;
  const orgs = {Army:/ army /, 'Marine Corps':/ marines? | usmc /, Navy:/ navy /, 'Air Force':/ air force | usaf /, NASA:/ nasa /, USACE:/ usace | corps of engineers /, VA:/ va | veterans /, DOE:/ doe | energy /, USDA:/ usda | agriculture /};
  if (!f.site && !f.near) for (const o in orgs) if (orgs[o].test(s)) { f.org = o; break; }
  f.kind = /request|requisition|purchase|asking for|wants? to buy/.test(s) ? 'requests' : 'assets'; f.count = /how many|number of|count/.test(s);
  let rows;
  if (f.kind === 'requests') rows = REQUESTS.map(r => ({...r, dist: f.near ? miles(r.site, f.near) : null})); 
  else rows = ASSETS.map(a => ({...a, dist: f.near ? (a.site === f.near ? 0 : miles(a.site, f.near)) : null}));
  rows = rows.filter(r => (!f.type || r.type === f.type) && (!f.site || r.site === f.site) && (!f.org || site(r.site).org === f.org) && (!f.near || r.dist <= f.radius));
  if (f.kind === 'assets') rows = rows.filter(r => (!f.status || r.status === f.status) && (!f.days || r.idle >= f.days) && (!f.cond || r.cond === f.cond));
  rows.sort(f.near ? (a, b) => a.dist - b.dist : (a, b) => (b.idle || 0) - (a.idle || 0));
  const chips = [f.kind === 'requests' ? 'Purchase requests' : 'Equipment records'];
  if (f.type) chips.push('Type: ' + type(f.type).short); if (f.status) chips.push('Status: ' + f.status); if (f.days) chips.push('Idle ' + f.days + ' days or more');
  if (f.cond) chips.push('Condition: ' + f.cond); if (f.org) chips.push('Organization: ' + f.org); if (f.site) chips.push('Site: ' + site(f.site).name);
  if (f.near) chips.push('Within ' + f.radius + ' miles of ' + site(f.near).name);
  return {f, rows, chips, understood: chips.length > 1};
}

const money = n => '$' + Math.round(n).toLocaleString('en-US');
const moneyK = n => !n ? '$0' : n >= 1e6 ? '$' + (n / 1e6).toFixed(1) + 'M' : '$' + Math.round(n / 1000) + 'K';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function route(a, b) {
  const p = site(a), q = site(b), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, d = Math.hypot(q.x - p.x, q.y - p.y), lift = Math.min(90, d * .28);
  return `M${p.x},${p.y} Q${mx.toFixed(1)},${(my - lift).toFixed(1)} ${q.x},${q.y}`;
}
return {MAP, FLOOR, SITES, TYPES, ASSETS, REQUESTS, FACTORS, SOURCES, CARE, site, type, miles, haul, matches, score, ask, learn, unlearn, learned, money, moneyK, esc, route, orgs: [...new Set(SITES.map(s => s.org))]};
})();
