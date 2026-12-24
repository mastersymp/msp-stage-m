/* ---------- Reading a tech rider: rows of text in, a list of gear out ----------
   No page or app code in here, so it can be tested on its own (test/rider.test.js).
   A row is {cells:[{t,x,w}], tbl, big, bullet}: x and w only from PDFs, tbl only from real tables. */
const RiderRead = (() => {
  const SECTS = { inputs: 'Inputs', monitors: 'Monitors', pa: 'PA', backline: 'Band', lighting: 'Lighting', video: 'Video & drapes', staging: 'Staging', power: 'Power & tech' };
  // What a thing becomes when the rider only says where it belongs.
  const FALLBACK = { inputs: 'inst', monitors: 'wedge', pa: 'main', backline: 'block', lighting: 'par', video: 'block', staging: 'block', power: 'power', '': 'block' };

  // First match wins, so the specific ones come first. [pattern, built-in item, section]
  const GEAR = [
    [/drum\s*(riser|platform)|\brisers?\b|\bpodests?\b/, 'riser', 'staging'], [/drum\s*fill/, 'drumfill', 'monitors'], [/drum\s*(rug|carpet|mat)|\brugs?\b|\bcarpets?\b/, 'zone', 'staging'],
    [/drum\s*(shield|screen)|plexi/, 'wall', 'staging'], [/throne|drum\s*(stool|seat)/, 'throne', 'backline'],
    [/side\s*-?\s*fills?/, 'sidefill', 'monitors'], [/front\s*-?\s*fills?/, 'ffill', 'pa'], [/\biems?\b|in[\s-]?ears?|\bpsm\s?\d+|\bp16\b|personal mix/, 'iem', 'monitors'],
    [/confidence|teleprompter|prompter|comfort monitor/, 'tv', 'video'], [/\bwedges?\b|(floor|stage|foldback)\s+monitors?|\bfoldbacks?\b/, 'wedge', 'monitors'],
    [/follow\s*-?\s*spots?/, 'follow', 'lighting'], [/lighting (desk|console|control|board)|light board|\blx (desk|console)|grand\s?ma|\bma[23]\b|avolites|chamsys|\bhog\s?4/, 'ldesk', 'lighting'],
    [/dimmers?/, 'dimmer', 'lighting'], [/haz(e|er|ers)\b|(fog|smoke)( machines?|gers?)?\b|foggers?/, 'hazer', 'lighting'],
    [/blinders?|molefay|mole\b/, 'blinder', 'lighting'], [/strobes?|atomic\s?3000/, 'strobe', 'lighting'], [/uplight(s|er|ers)?|up-light(s|ers)?/, 'uplight', 'lighting'],
    [/truss\s*(tower|totem)s?|totems?/, 'tower', 'lighting'], [/truss(es|ing)?\b/, 'truss', 'lighting'], [/light(ing)?\s*(stand|tree)s?|t-?bars?\b/, 'lstand', 'lighting'],
    [/(led|pixel)\s*(bar|batten|strip)s?|battens?|cyc\s*lights?/, 'lbar', 'lighting'], [/light(ing)?\s*(bar|pipe)s?|electrics\b/, 'pipe', 'lighting'],
    [/(moving|mover).*wash|wash\s*mov|mac aura|wash\s*(light|fixture)s?/, 'wash', 'lighting'], [/(moving|mover).*beam|beam\s*(light|fixture|moving)|sharpy/, 'lbeam', 'lighting'], [/moving\s*(head|light|spot)s?|\bmovers?\b|spot\s*(light|fixture|moving)/, 'mspot', 'lighting'],
    [/fresnels?/, 'fres', 'lighting'], [/lekos?|ellipsoidals?|source\s?(four|4)|profile\s*(spot|light|fixture)s?|\bprofiles\b/, 'ellip', 'lighting'], [/\bpars?\b|par\s?-?\s?(can|64|56|38)s?|par\s?cans?/, 'par', 'lighting'],
    [/(led|video)\s*(wall|screen|panel)s?/, 'ledwall', 'video'], [/projectors?/, 'projector', 'video'], [/(projection|projector)\s*screens?|\bscreens?\b/, 'screen', 'video'], [/back\s?drops?|drap(e|es|ing)\b|curtains?|\bcyc(lorama)?\b/, 'drape', 'video'],
    [/banners?|scrims?/, 'banner', 'video'], [/\btvs?\b|television|displays?\b/, 'tv', 'video'], [/cameras?/, 'camera', 'video'],
    [/sub\s?-?woofers?|\bsubs?\b/, 'sub', 'pa'], [/delay\s*(tower|speaker|stack)s?/, 'delay', 'pa'], [/line\s*array|flown (pa|speaker|main)s?/, 'flown', 'pa'],
    [/stage\s*box(es)?|\bsnakes?\b|multi-?core|\bdl(16|32|153|155)\b/, 'snake', 'inputs'],
    [/bass\s*(guitar\s*)?(amp|cab|rig|head|combo|stack)|ampeg|\bsvt\b|markbass|aguilar|darkglass|gallien|hartke|ashdown|trace elliot|\b8\s?x\s?10\b/, 'bassamp', 'backline'],
    [/(guitar|gtr|gui?t)\.?\s*(amp|cab|rig|head|combo|stack)|\bfender\b.*(twin|deluxe|reverb|hot\s?rod|princeton|bassman|blues)|(twin|deluxe)\s*reverb|marshall|\bvox\s?ac|\bac\s?(15|30)\b|mesa\s?boogie|\bjcm\s?\d+|\bjc-?\s?120|jazz chorus|\b[124]\s?x\s?12\b/, 'gtramp', 'backline'],
    [/leslie/, 'gtramp', 'backline'], [/hammond|\borgans?\b/, 'organ', 'backline'], [/(digital|stage|electric)\s*pianos?|keyboards?\b(?!\s*stand)|\bsynth(s|esi[sz]ers?)?\b|\bnord\b|\brhodes\b|\bwurli\w*|\bkorg\b|\bmoog\b|\bkeys\b/, 'keys', 'backline'],
    [/pianos?\b|steinway/, 'piano', 'backline'], [/congas?|bongos?|timbales?|caj[oó]ns?|djembes?|percussion/, 'perc', 'backline'],
    [/kick\s*drums?|bass\s*drums?|^kick$/, 'kick', 'backline'], [/snare(\s*drums?)?\b/, 'snare', 'backline'], [/floor\s*toms?/, 'ftom', 'backline'], [/(rack\s*)?\btoms?\b/, 'rtom', 'backline'], [/hi-?\s?hats?/, 'hh', 'backline'], [/cymbals?|\bcrash\b|\bchina\b|\bride\b/, 'cym', 'backline'],
    [/drum\s*-?\s*(kit|set)s?|\bdrums\b|\b[4-9]\s*-?\s*(piece|pc)\b.*(drum|kit)|(yamaha|\bdw\b|pearl|tama|gretsch|ludwig|sonor|mapex).*(kit|maple|birch|custom)/, 'kit', 'backline'],
    [/\bamp(s|lifiers?)?\b|\bcombos?\b/, 'gtramp', 'backline'], [/\b(vocalist|singer)s?\b/, 'vocalist', 'backline'], [/\b(guitarist|bassist|drummer|keyboardist|musician|dancer|player|performer)s?\b/, 'musician', 'backline'],
    [/music\s*stands?/, 'mstand', 'staging'], [/lecterns?|podiums?(?!\s*mic)/, 'lectern', 'staging'], [/pulpits?/, 'pulpit', 'staging'], [/ramps?\b/, 'ramp', 'staging'], [/stairs?|\bsteps\b/, 'stairs', 'staging'], [/chairs?|stools?/, 'chair', 'staging'], [/\btables?\b/, 'table', 'staging'],
    [/stage\s*(deck|section)s?|decking/, 'deck', 'staging'], [/barricades?|crowd barriers?/, 'barricade', 'staging'], [/tents?|gazebos?|marquees?/, 'tent', 'staging'],
    [/generators?|\bgenn(y|ies)\b/, 'generator', 'power'], [/distros?\b|power distribution/, 'distro', 'power'], [/power\s*(strip|bar)s?|extension (cord|lead|cable)s?|multi-?\s?plugs?/, 'strip', 'power'], [/power\s*(drop|outlet|socket|point|supply|feed)s?|\b(quad box|edison|outlets?|sockets?)(es)?\b|\d+\s*a(mp)?\b.*(phase|supply|circuit)|circuits?\b/, 'power', 'power'],
    [/talk\s?back/, 'tb', 'inputs'], [/stereo\s*di\b/, 'sdi', 'inputs'], [/\bd\.?i\.?s?\b(\s*box(es)?)?|direct\s*box(es)?|\bj48\b|\bjdi\b/, 'di', 'inputs'],
    [/head\s?sets?|lava?l?i?ers?\b|\blavs?\b/, 'headset', 'inputs'], [/(wireless|radio|rf)\s*(\w+\s*)?(mics?|microphones?|handhelds?|vocals?)|handheld\s*(wireless|radio)|\b(ulx|slx|blx|qlx)-?d?\b/, 'wvox', 'inputs'],
    [/choir\s*mics?/, 'choir', 'inputs'], [/(podium|lectern|gooseneck)\s*mics?/, 'podium', 'inputs'], [/(crowd|audience|ambien\w+)\s*mics?/, 'amb', 'inputs'], [/\be\s?604\b|clip[\s-]?on|\b4099\b|beta\s?98/, 'clip', 'inputs'],
    [/\b(sm|beta)\s?-?\s?58a?\b|\be\s?[89][3-6]5\b|\bkms\s?10\d|\bbeta\s?87|(vocal|vox)\s*(mics?|microphones?)/, 'vox', 'inputs'], [/\bsm\s?-?\s?(57|81|7b?)\b|\bbeta\s?-?\s?(52|57|91)a?\b|\bmd\s?421|\be\s?(602|609|901|902|906|914)\b|\bd\s?112|\bakg\b|\bm88\b|\bmics?\b|\bmicrophones?\b|condensers?/, 'inst', 'inputs'],
    [/laptops?|playback|macbook/, 'playback', 'inputs'],
    [/(sound|audio|mixing|foh|digital|monitor)\s*(desk|console|board|mixer)|\bmixers?\b|\bconsoles?\b|\bfoh\b|\b(m32|x32|cl5|ql5|sd\d+|sq-?\d|dlive|avantis)\b/, 'foh', 'pa'],
    [/\bpa\s*(system|speaker)?s?\b|loud\s?speakers?|speakers?\b|\bmains?\b/, 'main', 'pa'], [/pedal\s?boards?/, 'block', 'backline'], [/\bmonitors?\b/, 'wedge', 'monitors'],
  ];
  const SIZE = { pedalboard: { w: .7, h: .4, tall: .12 } };
  const SMALL = /\b(cables?|leads?|xlrs?|tape|gaff\w*|batter(y|ies)|towels?|water|clips?|adapt[eo]rs?|strings?|picks?|sticks?|spares?|(mic|microphone|boom|keyboard|guitar|x)\s*stands?|stands? for|booms?)\b/i;
  const NEVER = /\b(no|not|without|never|don'?t|do not|cannot|can'?t|isn'?t)\b/i;
  const WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
  const NOTQTY = /^(-|\/|["'”’′″]|ch\b|chan|way\b|k?w\b|k?va\b|amps?\b(?!\s*(\(|$|for))|a\b|ph(ase)?\b|v\b|volts?|hz|mm\b|cm\b|m\b|ft\b|feet|foot|in\b|inch|inputs?\b|outputs?\b|sp(ace)?\b|u\b|(st|nd|rd|th)\b|piece|pc\b|string|octave|key\b|note\b|hours?|hrs?|min|people|persons?|crew|days?|weeks?|am\b|pm\b|%|\+|°)/i;

  const tidy = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u00a0\s]+/g, ' ').trim();
  const cut = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') || s.slice(0, n);

  /* What is this? Section words settle the ones that mean different things in different places. */
  function guess(text, sect) {
    const s = tidy(text).toLowerCase(); if (!s) return null;
    if (sect === 'video' && /monitors?\b/.test(s)) return { base: 'tv', sect };
    if (sect === 'lighting') { if (/\b(desk|console|board)\b/.test(s)) return { base: 'ldesk', sect }; if (/distro|dimm/.test(s)) return { base: 'dimmer', sect }; if (/\bspots?\b/.test(s) && !/follow/.test(s)) return { base: 'mspot', sect }; if (/\bwash(es)?\b/.test(s)) return { base: 'wash', sect }; if (/\bbeams?\b/.test(s)) return { base: 'lbeam', sect }; }
    if (sect === 'backline' && /\bbass(es)?\b/.test(s) && /amp|cab|head/.test(s)) return { base: 'bassamp', sect };
    for (const [re, base, own] of GEAR) if (re.test(s)) return { base, sect: own, hit: s.match(re)[0] };
    return null;
  }

  /* An input channel: the mic decides, then the source. */
  function guessInput(source, mic, stand) {
    const m = tidy(mic).toLowerCase(), s = tidy(source).toLowerCase(), st = tidy(stand).toLowerCase(), all = `${s} ${m}`;
    const stereo = /stereo|\bst\b|\bl\s*[/&+]\s*r\b/.test(all);
    if (/talk\s?back/.test(all)) return 'tb';
    if (/head\s?set|\blav|lapel/.test(`${all} ${st}`)) return 'headset';
    if (/wireless|radio|\brf\b|\b[uqsbg]lx/.test(all) && !/\bdi\b/.test(m) && !/guitar|gtr|bass/.test(s)) return 'wvox';
    const voice = /\bvox\b|vocal|\bvoc\b|\bbvs?\b|\bsing(er|ers|ing)?\b|voice|harmon(y|ies)/.test(s) && !/tracks?\b|playback/.test(s);
    if (!voice && /playback|tracks?\b|laptop|computer|ableton|ipad|\bclick\b|backing|\bdj\b|video audio/.test(s) || /laptop/.test(m)) return 'playback';
    if (/\bd\.?i\.?\b|direct|\bj48\b|\bjdi\b|\bline\b|\bxlr\b/.test(m)) return stereo ? 'sdi' : 'di';
    if (/podium|lectern|pulpit|gooseneck/.test(`${all} ${st}`)) return 'podium';
    if (/choir/.test(s)) return 'choir';
    if (/crowd|audience|ambien|\bamb\b/.test(s)) return 'amb';
    if (/clip|\be\s?604|4099|beta\s?98|\bd-?vote/.test(`${m} ${st}`)) return 'clip';
    if (voice || /\bmc\b|speech|speaker/.test(s) || /(sm|beta)\s?-?58|\bkms/.test(m)) return 'vox';
    if (m) return 'inst';
    if (/\bkeys?\b|keyboard|synth|piano|nord|\bbass\b(?! drum)|acoustic|\bpad\b|spd|sampler|fiddle|violin/.test(s)) return stereo || /keys|keyboard|synth|piano|nord/.test(s) ? 'sdi' : 'di';
    return 'inst';
  }
  const STAND = [[/clip/, 'Clip'], [/goose/, 'Gooseneck'], [/hand/, 'Handheld'], [/head/, 'Headset'], [/tall|long|large|high/, 'Tall boom'], [/short|small|low|mini/, 'Short boom'], [/straight|round|upright/, 'Straight stand'], [/desk|table/, 'Desk stand'], [/port/, 'Kick port'], [/inside|in(ternal)?$|pillow/, 'Inside drum'], [/^d\.?i\.?$/, 'DI'], [/boom/, 'Tall boom']];
  function stand(v) { const s = tidy(v).toLowerCase(); if (!s || /^(-|n\/?a|none|no|x|y|yes)$/.test(s)) return ''; const f = STAND.find(([re]) => re.test(s)); return f ? f[1] : 'Other'; }
  const yes = (v) => { const s = tidy(v).toLowerCase(); return !!s && !/^(n|no|-|–|0|off|false|n\/a)$/.test(s); };

  /* "2 x Shure SM58 (with clips)" -> 2, "Shure SM58", "with clips" */
  function qtyOf(text) {
    let s = tidy(text).replace(/^[•●▪■◦·*–—➢✓-]+\s*/, ''), m;
    if ((m = s.match(/^\(?(\d{1,3})\)?\s*(?:pairs?|prs?)\b\.?\s*(?:of\s+)?(.+)/i))) return { qty: +m[1] * 2, rest: m[2], said: true };
    if ((m = s.match(/^(\d{1,3})\s*[x×]\s*(?=\d+(?:[.,]\d+)?\s*(?:'|’|ft|feet|m\b|meter|metre))(.+)/i)) && /truss|pipe|bar\b|drape|section/i.test(m[2]) && !/^\S+\s*[x×]/i.test(m[2])) return { qty: +m[1], rest: m[2], said: true };
    if ((m = s.match(/^\(?(\d{1,3})\)?\s*(?:[x×]|no\.|pcs?\.?|off|units?|sets?(?: of)?)\s+(?=\S)(.+)/i)) && !/^\d+(?:[.,]\d+)?\s*(?:'|’|ft|feet|m\b|["”]|\w*\s*(?:riser|stage|platform|deck)|[x×]\s*\d+\s*(?:'|ft|m\b))/i.test(m[2])) return { qty: +m[1], rest: m[2], said: true };
    if ((m = s.match(/^\(?(\d{1,3})[x×]\s?(?=[a-z])(.+)/i))) return { qty: +m[1], rest: m[2], said: true };
    if ((m = s.match(/^\((\d{1,3})\)\s*(.+)/))) return { qty: +m[1], rest: m[2], said: true };
    if ((m = s.match(/^(\d{1,3})\s+(.+)/)) && !NOTQTY.test(m[2]) && !/^[x×]\s*\d/i.test(m[2])) return { qty: +m[1], rest: m[2], said: true };
    if ((m = s.match(/^(a pair of)\s+(.+)/i))) return { qty: 2, rest: m[2], said: true };
    if ((m = s.match(/^(a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve)\s+(?:\(\d+\)\s*)?(.+)/i))) return { qty: WORDS[m[1].toLowerCase()], rest: m[2], said: true };
    if ((m = s.match(/^(.+?)\s*[-–:(]?\s*(?:[x×]\s*(\d{1,3})|\(\s*[x×]?\s*(\d{1,3})\s*[x×]?\s*\))\)?$/i)) && !/\d\s*(?:'|ft|m|")?$/.test(m[1])) return { qty: +(m[2] || m[3]), rest: m[1], said: true };
    if ((m = s.match(/^([^:]{3,}):\s*(\d{1,2})$/))) return { qty: +m[2], rest: m[1], said: true };
    return { qty: 1, rest: s, said: false };
  }
  function nameOf(text) {
    let s = tidy(text).replace(/^(of|the|good|quality|high-quality|professional)\s+/i, ''), notes = '';
    const m = s.match(/^(.{3,}?)\s*(?:\(|;|,|:\s| [-–—] |\s(?=(?:with|incl|including|for|from|on|to be|w\/|must|should|minimum|or (?:similar|equivalent|better))\b))(.*)$/i);
    if (m) { s = m[1]; notes = text.slice(text.indexOf(m[1]) + m[1].length).replace(/^[\s(;,:–—-]+/, '').trim(); if (!notes.includes('(')) notes = notes.replace(/\)/, ''); }
    s = s.replace(/[\s.,:;–-]+$/, '');
    return { name: cut(s.charAt(0).toUpperCase() + s.slice(1), 60), notes: cut(notes, 200) };
  }

  /* 8' x 8' x 1', 2.4 x 2.4 m, 10 ft. Metres out. Speaker counts such as 4x12 are not sizes. */
  const UNIT = `(mm|cm|m|met(?:er|re)s?|ft|feet|foot|in(?:ch(?:es)?)?|'|’|′|"|”|″)?`;
  const RE_SIZE = new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*${UNIT}(?:\\s*(\\d+)\\s*(?:"|”|in))?\\s*(?:x|×|by)\\s*(\\d+(?:[.,]\\d+)?)\\s*${UNIT}(?:\\s*(\\d+)\\s*(?:"|”|in))?(?:\\s*(?:x|×|by)\\s*(\\d+(?:[.,]\\d+)?)\\s*${UNIT})?(?![\\w])`, 'i');
  const RE_LEN = /(\d+(?:[.,]\d+)?)\s*(mm|cm|m|met(?:er|re)s?|ft|feet|foot|'|’)(?![\w])/i;
  const toM = (n, u, inches) => { const v = parseFloat(String(n).replace(',', '.')), k = (u || '').toLowerCase(); const f = /^mm/.test(k) ? .001 : /^cm/.test(k) ? .01 : /^m/.test(k) ? 1 : /^(ft|f|'|’|′)/.test(k) ? .3048 : .0254; return v * f + (inches ? inches * .0254 : 0); };
  function sizeOf(text, base, column) {
    const s = tidy(text), big = ['riser', 'deck', 'zone', 'screen', 'ledwall', 'table', 'drape', 'banner', 'tent', 'block', 'ramp'].includes(base), m = s.match(RE_SIZE), ok = (v, d) => v >= .05 && v <= 60 ? Math.round(v * 100) / 100 : d;
    if (m) {
      const any = m[2] || m[5] || m[8]; if (!any && !big && !column) return {};
      const u = any || (+m[1] > 5 || +m[4] > 5 ? 'ft' : 'm'); if (/^(in|"|”|″)/.test(u) && !column && !big) return {};
      const a = ok(toM(m[1], m[2] || u, m[3])), b = ok(toM(m[4], m[5] || u, m[6])), c = m[7] && ok(toM(m[7], m[8] || u));
      if (!a || !b) return {};
      return ['screen', 'ledwall', 'drape', 'banner'].includes(base) ? { w: a, tall: b } : { w: a, h: b, ...(c ? { tall: c } : {}) };
    }
    const l = s.match(RE_LEN); if (l && (['truss', 'pipe', 'drape', 'ledwall', 'screen', 'lbar', 'barricade', 'table', 'tower'].includes(base) || column)) { const v = ok(toM(l[1], l[2])); if (v) return base === 'tower' ? { tall: v } : { w: v }; }
    return {};
  }

  const HEADS = [
    ['inputs', /^(channel|input|patch|mic(rophone)?|audio input)s?\s*(\/?\s*(mic(rophone)?|di|input|channel|patch)s?)?\s*(list|patch|sheet|plot|requirements)?$/], ['monitors', /monitor|in[\s-]?ear|\biem|foldback/], ['lighting', /light|\blx\b/], ['video', /video|visual|projection|screens?\b|^set$|scenery|media/],
    ['hosp', /hospitality|catering|dressing|green\s?room|meals?|refreshments|accommodation|rider extras/], ['crew', /\bcrew\b|personnel|labou?r|parking|access|load[\s-]?(in|out)|security|merch|payment|insurance|cancel/], ['sched', /schedule|timetable|run(ning)? (order|sheet)|timings?/], ['contacts', /contacts?\b/],
    ['backline', /back\s?line|instruments?\b|band (gear|equipment|setup)|^(the )?band$|^drums?$|^(guitars?|bass|keys|keyboards)$/], ['pa', /\bp\.?a\.?\b|front of house|\bfoh\b|sound (system|reinforcement|requirements)|^(audio|sound)$|consoles?$/],
    ['power', /power|electric/], ['plot', /stage plot|plan$/], ['staging', /stag(e|ing)|risers?|furniture/], ['other', /^(other|general|notes?|misc|additional|special|introduction|about|important)/],
  ];
  const headSect = (t) => { const s = tidy(t).toLowerCase().replace(/^(\d+[.)]|[a-z][.)]|[ivx]+\.)\s*/, '').replace(/[:.\s]+$/, '').replace(/\b(technical|tech|requirements?|specifications?|specs?|needs|details)\b/g, '').trim(); if (!s) return ''; const f = HEADS.find(([, re]) => re.test(s)); return f ? f[0] : ''; };
  const QUIET = ['hosp', 'crew', 'sched', 'contacts', 'plot', 'other']; // read for notes, not for gear

  const COLS = [
    ['p48', /^(\+?48\s?v?|phantom( power)?)$/], ['ch', /^(ch|chan|channel|ch(annel)?\.?\s*(no|number|#)|input\s*(#|no))\.?$/], ['num', /^(#|no|nr|num(ber)?)\.?$/], ['qty', /^(qty|quantity|quant|amount|count|how many|pcs|units)\.?$/],
    ['mic', /^(mic(rophone)?s?(\s*(\/|or|&)\s*(di|line|d\.i\.|input))?|di\s*\/\s*mic|preferred mic|mic (type|model)|capture|transducer)$/], ['source', /^(source|instrument|input( name| source)?|signal|channel name)$/], ['stand', /^(stand|mic stand|stands?\s*(\/|or)\s*(mount|clip)|stand type|mount(ed)?)$/],
    ['mix', /^(mix|aux|mon(itor)? mix|send|mix\s*(#|no))\.?$/], ['who', /^(monitor|who( for)?|for|position|performer|musician|artist|location)$/], ['unit', /^unit$/], ['fixture', /^(fixture|light|luminaire)s?$/],
    ['item', /^(item|equipment|gear|description|product|article|what you need)s?$/], ['make', /^(make|model|brand|make\s*(\/|and|&|or)\s*model|manufacturer|preferred( make)?)$/], ['type', /^(type|kind)$/], ['size', /^(size|dimensions?|w\s*x\s*d.*)$/],
    ['notes', /^(notes?|comments?|remarks?|info|purpose|supplied by|provided by)$/], ['detail', /^(details?|answer|your answer)$/], ['role', /^(role|position held|title)$/], ['name', /^name$/], ['phone', /^(phone|tel(ephone)?|mobile|cell)$/], ['email', /^e-?mail$/], ['time', /^time$/], ['what', /^what$/], ['topic', /^(topic|show)$/],
  ];
  // One letter wrong, as when a picture is read: "lnstrument", "Mic/Dl".
  const PLAIN = ['instrument', 'source', 'channel', 'input', 'mic/di', 'microphone', 'stand', 'notes', 'position', 'monitor', 'type', 'item', 'quantity', 'make', 'model', 'description', 'comments', 'fixture'];
  const near = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, off = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++off > 1) return false; if (a.length >= b.length) i++; if (b.length >= a.length) j++; } return off + (a.length - i) + (b.length - j) <= 1; };
  function header(cells, low) {
    if (low) cells = cells.map((c) => { const s = tidy(c.t).toLowerCase(), w = s.length > 3 && s.length < 14 && PLAIN.find((x) => near(s, x)); return w ? { ...c, t: w } : c; });
    if (cells.filter((c) => c.t).length < 2) return null;
    const used = new Set(), cols = [];
    // A Model column goes with Make. In a picture, "Mic / DI" and "Size (W x D x H)" can come in pieces, right behind each other. Further away, DI is a column of its own, with Yes and No in it.
    const part = (s, c, was) => used.has('make') && /^\W*model\W*$/.test(s) ? 'make' : !low || !was || !(c.x - was.x - was.w < 16) ? '' : used.has('mic') && /^\W*d[il1]\W*$/.test(s) ? 'mic' : used.has('size') && /^[(wxdh×\s)]+$/.test(s) ? 'size' : '';
    cells.forEach((c, i) => { const s = tidy(c.t).toLowerCase().replace(/\s*\((m|ft|x|y\/n|w x d.*)\)$/, ''); const f = s && COLS.find(([k, re]) => !used.has(k) && re.test(s)); if (f) { used.add(f[0]); cols.push({ k: f[0], i, x: c.x, w: c.w }); } else if (s) cols.push({ k: part(s, c, cells[i - 1]), i, x: c.x, w: c.w }); });
    const named = cols.filter((c) => c.k), has = (...k) => k.some((x) => used.has(x)); if (named.length < 2 || named.length < cols.length / 2) return null;
    const num = cols.find((c) => c.k === 'num'); if (num) { num.k = has('mic', 'source', 'stand') ? 'ch' : 'qty'; used.add(num.k); }
    let kind = '';
    if (has('phone', 'email')) kind = 'contacts'; else if (has('topic') && has('detail')) kind = 'topic'; else if (has('unit') && has('fixture')) kind = 'fixtures'; else if (has('time') && has('what', 'item', 'notes')) kind = 'sched'; else if (has('mix')) kind = 'mons';
    else if (has('mic', 'source', 'stand') && (has('ch') || has('source') && has('mic', 'stand')) && !has('qty')) kind = 'inputs'; else if (has('item') && has('detail')) kind = 'kv'; else if (has('qty', 'make', 'type', 'size', 'notes') && has('item', 'fixture', 'make', 'source', 'type', 'mic')) kind = 'gear'; else if (has('ch')) kind = 'inputs';
    // A column with a heading of its own kind, or one that was hard to read: fill the gap that matters, from the left.
    const gap = (k) => { const c = !has(k) && cols.find((x) => !x.k); if (c) { c.k = k; used.add(k); } };
    if (kind === 'inputs' && !has('item', 'name')) { gap('source'); gap('mic'); } else if (kind === 'mons' && !has('source', 'item', 'name')) gap('who');
    return kind ? { kind, cols, sect: '' } : null;
  }
  function byColumn(row, T, tbl) {
    const o = {};
    for (let i = 0; i < row.cells.length; i++) {
      const c = row.cells[i]; if (!c.t) continue; let col;
      if (tbl) col = T.cols.find((k) => k.i === i);
      else { let best = 0; for (const k of T.cols) { const ov = Math.min(c.x + c.w, k.x + k.w) - Math.max(c.x, k.x); if (ov > best) { best = ov; col = k; } } if (!col) for (const k of T.cols) if (k.x <= c.x + 4) col = k; if (!col) col = T.cols[0]; }
      if (col && col.k) o[col.k] = o[col.k] ? `${o[col.k]} ${c.t}` : c.t;
    }
    return o;
  }

  /* "Kick out D6", "Lead vocal Beta 58" -> the source and its mic, for lists where the two run together. */
  // "Choir R" with its R read into the mic's column. What follows has to be a mic by itself: RE20, R121, LCT 440 and Radial are not an R or L and a mic.
  const SIDE = /^([LR])(?:\s?(?=(?:beta|sm|ksm|kms?|md|mkh|tlm)\s?\d|re\d\d\b|r-?(?:10|84|88|121|122)\b|lct\s?\d|c\d{3}|d(?:6|112)\b|dpa\b|di\b)|\s(?=(?:e|at|atm)\s?\d{3}|(?:shure|sennheiser|akg|audix|neumann|rode|royer|lewitt|radial|stereo di)\b))(.+)$/i;
  const MIC = /^(.*[a-z)][a-z).\d]*(?:\s+[LR])?)\s+((?:shure|sennheiser|akg|audix|neumann|rode|beyer(?:dynamic)?|electro-?voice|audio-?technica|royer|lewitt|radial)\s.+|(?:beta|sm|ksm|km|kms|md|mkh|tlm|atm|at|pga?|re|nt|e)\s?\d{1,4}[a-z]?|(?:d[246]|d112|m88|m80|m201|c414|c451|c535|c1000s?|u87|u47|i5|dpa ?\d{4}|lct ?\d{3}|r-?(?:10|84|88|121|122)|j48|jdi)|(?:(?:stereo|active|passive|mono)\s)?d[il1](?: box)?)$/i;
  function collector() {
    const out = { act: '', event: '', date: '', contacts: [], sched: [], text: {}, items: [], left: [], rows: 0 };
    const put = (i) => { i.qty = Math.max(1, Math.min(200, Math.round(i.qty) || 1)); out.items.push(i); return i; };
    function input(o) {
      let source = tidy(o.source || o.item || o.name).replace(/ NTS$/, ' NT5').replace(/ [€£](?=[689]\d\d$)/, ' e'); const m = !o.ch && source.match(/^(\d{1,2}(?:\s*[-/&]\s*\d{1,2})?)\s+(\D.*)$/); if (m) { source = m[2]; o = { ...o, ch: m[1] }; }
      const mic = tidy(o.mic || o.make || o.type).replace(/\bD[l1|](?= box|$)/, 'DI').replace(/^SMS(?=[78]$)/, 'SM5').replace(/\bNTS$/, 'NT5').replace(/^REZ20$/, 'RE20').replace(/^([LR]) \1(?=R)/, '$1 ').replace(/^[€£](?=[689]\d\d$)/, 'e').replace(/^KM[Il]84$/, 'KM184'); if (!source && !mic) return; const side = mic.match(SIDE); if (side && /^[LR]/.test(mic) && /[a-z]{3}$/i.test(source)) return input({ ...o, source: `${source} ${side[1]}`, mic: side[2] }); if (!mic && /[a-z]{3}/i.test(source)) { const two = source.match(MIC), by = two && two[1].match(/^(.*[a-z)\d])\s+(shure|sennheiser|akg|audix|neumann|rode|royer|lewitt|radial|telefunken|dpa|electro-?voice|audio-?technica)$/i); if (two) return input({ ...o, source: by ? by[1] : two[1], mic: by ? `${by[2]} ${two[2]}` : two[2] }); }
      const base = o.base || guessInput(source, mic, o.stand), st = stand(o.stand), notes = [tidy(o.notes), st === 'Other' ? tidy(o.stand) : ''].filter(Boolean).join('. ');
      put({ sect: 'inputs', base, qty: +o.qty || 1, name: cut(source || mic, 60), make: cut(source ? mic : '', 120), ch: tidy(o.ch).replace(/^ch\w*\.?\s*/i, '').slice(0, 12), stand: st || (/\b(oh|over\s?heads?)\b/i.test(source) ? 'Tall boom' : ''), p48: yes(o.p48), notes: cut(notes, 200), state: 'sure', src: '' });
    }
    function mon(o) {
      let who = tidy(o.who || o.source || o.name || o.item), type = tidy(o.type || o.make); const both = !type && who.match(/^(\D{3,}?)\s+(\d{1,2}\s*[x×]\s*\D+)$/i); if (both) { who = both[1]; type = both[2]; } if (!who && !type) return; const g = guess(type, 'monitors') || guess(who, 'monitors'), base = o.base || (g && g.sect === 'monitors' ? g.base : 'wedge');
      put({ sect: 'monitors', base, qty: +o.qty || qtyOf(type).qty || 1, name: cut(who || type, 60), make: cut(who && type && !/^\W*(\d+\s*x?\s*)?(wedges?|iem( packs?)?|in[\s-]?ears?|side\s?fills?|drum\s?fills?)$/i.test(type) ? type : '', 120), mix: tidy(o.mix).replace(/^mix\s*/i, '').slice(0, 12), notes: cut(tidy(o.notes), 200), state: 'sure', src: '' });
    }
    function gear(o, sect, src) {
      let item = tidy(o.item || o.fixture || o.source || o.type || o.mic).slice(0, 400), make = tidy(o.make).slice(0, 400); if (!item && make) { item = make; make = ''; } if (!item) return;
      const q = qtyOf(item), said = parseInt(tidy(o.qty), 10), n = nameOf(q.rest), g = o.base ? { base: o.base, sect } : guess(n.name, sect) || guess(`${q.rest} ${make}`, sect);
      if (!g && !sect) { out.left.push(src || item); return; }
      const base = g ? g.base : FALLBACK[sect], small = !o.base && SMALL.test(n.name) && !(g && /^(mstand|lstand|strip|vox|inst|clip|podium)$/.test(g.base) && !/stands?\b/i.test(n.name.replace(/music stands?/i, '')));
      const dim = sizeOf(`${o.size || q.rest}`, base, !!o.size); if (dim.w && !o.size) n.name = tidy(n.name.replace(RE_SIZE, ' ').replace(RE_LEN, ' ')).replace(/^\W+|[\s,(–-]+$/g, '').replace(/^./, (c) => c.toUpperCase()) || n.name;
      const extra = /pedal\s?board/i.test(item) ? SIZE.pedalboard : {};
      put({ sect: g && !(sect && FALLBACK[sect] === 'block' && !g.sect) ? g.sect || sect : sect, base, qty: said > 0 ? said : /^0/.test(tidy(o.qty)) ? 1 : q.qty, name: n.name, make: cut(make, 120), notes: cut([n.notes, tidy(o.notes)].filter(Boolean).join('. '), 200), ...extra, ...dim,
        state: small ? 'off' : g ? 'sure' : 'check', why: small ? 'Small item, not usually on a plot' : g ? '' : 'Not sure what this looks like', src: src || '' });
    }
    return { out, put, input, mon, gear };
  }

  // The rows of the Notes table in StageM's own form. Without anything beside them they look like headings. Another rider's table hasn't got these six in a row.
  const LABEL = /^(stage and access|sound|lighting|crew|hospitality|other)$/i;
  const ownNotes = (rows, k) => { const L = rows.slice(k + 1, k + 60).filter((r) => r.cells.length && LABEL.test(tidy(r.cells[0].t))).slice(0, 6).map((r) => tidy(r.cells[0].t).toLowerCase()), all = ['stage and access', 'sound', 'lighting', 'crew', 'hospitality', 'other']; return all.filter((t) => L.includes(t)).length > 4 && L.every((t, i) => !i || all.indexOf(t) > all.indexOf(L[i - 1])); };
  const TOPICS = [['stage', /stage|venue|access/], ['pa', /sound|\bpa\b|front of house/], ['lighting', /light/], ['crew', /crew/], ['hosp', /hosp|food|meal/], ['other', /other|anything/]];
  function topic(out, k, v) {
    k = tidy(k).toLowerCase(); v = String(v || '').trim(); if (!v) return;
    if (/^(artist|act|band|production)/.test(k)) out.act = tidy(v); else if (/^event/.test(k)) out.event = tidy(v); else if (/^date/.test(k)) out.date = tidy(v);
    else { const t = TOPICS.find(([, re]) => re.test(k)); if (t) out.text[t[0]] = [out.text[t[0]], v].filter(Boolean).join('\n'); }
  }

  // Long paragraphs are read a sentence or so at a time, and nothing is searched that's longer than that.
  function* shorten(rows) {
    let n = 0, left = 250000; const till = Date.now() + 4000; rows.cut = !!rows.over;
    for (const [at, r] of rows.entries()) {
      if (++n > 5000 || left < 0 || Date.now() > till) { rows.cut = true; return; }
      const cells = r.cells.slice(0, 60); for (const c of cells) left -= Math.min(400, String(c.t || '').length) + 4;
      if (cells.length === 1 && String(cells[0].t).length > 400) for (const t of (String(cells[0].t).slice(0, 40000).match(/[^.!?\n]{1,300}[.!?\n]*/g) || [])) { if (++n > 5000) { rows.cut = true; return; } yield { ...r, big: false, cells: [{ ...cells[0], t }] }; }
      else yield { ...r, at, cells: cells.map((c) => ({ ...c, t: String(c.t == null ? '' : c.t).slice(0, 400) })) };
    }
  }

  /* Any rider: follow the headings, use tables where there are some, and read lists and sentences for gear. */
  const isGear = (t) => { const g = guess(t, ''); return !!g && ['monitors', 'lighting', 'video', 'pa', 'staging', 'power'].includes(g.sect); };
  const KNOWN = /^(input list|channel list|monitors?|monitor (?:mix(?:es)?|list|requirements)|backline|band and backline|lighting|staging|power|hospitality|catering|video|schedule|contacts?|crew and access|pa and front of house|video and set|stage and venue|stage plot)$/i;
  /* Rows numbered 1, 2, 3 with a mic behind most of them are an input list, also when its heading couldn't be read. */
  function numbered(rows, isHead) {
    const mic = (t) => MIC.test(`Vocal ${tidy(t)}`);
    // A table without a heading row: "4 | Lead vocal | SM58".
    const cell = (r) => { const c = r.cells.map((x) => tidy(String(x.t || '').slice(0, 200))), t = c[1] || ''; return /^\d{1,2}[.)]?$/.test(c[0]) && /^[a-z]/i.test(t) ? { n: parseInt(c[0], 10), t, mic: MIC.test(t) || c.slice(2).some(mic) } : null; };
    const of = (r) => { if (r.tbl) return cell(r); const m = r.cells.map((c) => c.t).join(' ').slice(0, 200).match(/^\W{0,2}(\d{1,2})[.,)]?\s+(?![x×]\s)([a-z].*)$/i); const two = m && tidy(m[2]).match(MIC); return m ? { n: +m[1], t: tidy(m[2]), mic: !!two && !/^(shure|sennheiser|akg|audix|neumann|rode|royer|lewitt|radial|active|passive|stereo|mono)$|\bmics?$/i.test(two[1]) /* "3 Shure SM57" is a count */ } : null; };
    // "8 Strings L", after 7 and before 9: tall letters can make a row look like a heading in large type, but it goes on with the list.
    const at = rows.map(of);
    // "2. Monitors" is a heading, unless it's one of a list: "4. Keys", "5. Video", "6. Vocal".
    const dot = (r) => { const m = r && r.cells.length === 1 && String(r.cells[0].t).match(/^\s*(\d{1,2})[.)]\s/); return m ? +m[1] : -9; };
    rows.forEach((r, k) => { const n = dot(r); if (n > 0 && KNOWN.test(tidy(r.cells[0].t).replace(/^\d+[.)]\s*|:$/g, '')) && dot(rows[k - 1]) !== n - 1 && dot(rows[k + 1]) !== n + 1) { r.title = true; at[k] = null; } });
    // "1 Input list", "2 Monitors" with rows of their own below are headings too. "2 Monitors" alone can be a count.
    const heads = rows.map((r, k) => { const m = r.cells.length === 1 && !r.title && tidy(r.cells[0].t).match(/^(\d{1,2})\s+([a-z].{2,30}?):?$/i); return m && (KNOWN.test(m[2]) || headSect(m[2]) && !guess(m[2], '')) ? { k, n: +m[1], gear: /^monitors?$/i.test(m[2]) } : null; }).filter(Boolean);
    for (const h of heads) {
      if (heads.some((o) => (o.n - h.n) * (o.k - h.k) > 1 && Math.abs(o.n - h.n) === 1 && !(o.gear && h.gear))) { rows[h.k].title = true; at[h.k] = null; }
      else if (h.gear && h.n > 1) { const next = rows[h.k + 1], g = next && next.cells.length === 1 && guess(qtyOf(next.cells[0].t).rest, ''); if (g && g.sect === 'monitors') rows[h.k].headq = true; }
    }
    // A mic behind it, in a list that counts up: a channel, even where the list can't be followed.
    at.forEach((a, k) => { if (a && a.mic && !rows[k].scan && [at[k - 1] && at[k - 1].n < a.n, at[k + 1] && at[k + 1].n > a.n].some(Boolean)) rows[k].doubt = true; });
    at.forEach((a, k) => { const was = k && at[k - 1], next = at[k + 1]; if (a && rows[k].scan && rows[k].big && (was && was.n === a.n - 1 || next && next.n === a.n + 1 && (a.mic || next.mic))) rows[k].big = false; });
    for (let k = 0; k < rows.length; k++) {
      const a = at[k], typed = !rows[k].scan; let e = k, last = k, mics = 0, all = 0, gaps = 0; if (!a || typed && a.n !== 1) continue; let n = a.n; const run = [];
      for (; e < rows.length && e - last < 3; e++) {
        const b = at[e]; if (typed && e > k && rows[e].cells.length === 1 && isHead(rows[e])) break;
        if (!b || e > k && (b.n <= n || b.n > n + 3 && !(typed && b.mic))) { if (typed && b) break; continue; }
        if (b.n > n + 1) gaps++; n = b.n; last = e; all++; run.push(e); if (b.mic) mics++;
      }
      // "6 Wedges, 7 Hazers" after 5 inputs, and no mics below: more likely gear than channels 6 and 7.
      if (typed) { let cut = run.length; while (cut && !at[run[cut - 1]].mic) cut--; const from = run.slice(cut).findIndex((i, j) => isGear(at[i].t) || cut + j && at[i].n > at[run[cut + j - 1]].n + 1); if (from >= 0 && cut + from) { const off = run.splice(cut + from); let on = at[run[run.length - 1]].n; for (const i of off) if (at[i].n === ++on) rows[i].maybe = true; else break; last = run[run.length - 1]; all -= off.length; } }
      if (all > 3 && mics >= all * .5 || typed && all === 3 && mics === 3) { rows[k].starts = true; if (typed) { rows[last].ends = true; const weak = all < 5 || gaps || mics < all * .8; for (const i of run) if (weak || !at[i].mic) rows[i].maybe = true; } k = last; }
    }
  }
  function fromRows(rows) {
    const C = collector(), { out } = C, told = [], untold = [], prose = [], fixtures = []; let sect = '', T = null, last = null, title = '';
    let dot = false;
    const isHead = (r) => { if (r.cells.length > 1) return ''; const t = r.cells[0].t, words = t.split(/\s+/).length; if (words > 7 || r.bullet && !r.big || qtyOf(t).said && !/^\d+[.)]/.test(t) && !r.title || /\?$/.test(t)) return ''; const loud = r.big || /:$/.test(t) || !/[a-z]/.test(t) && /[A-Z]{2}/.test(t); return loud || KNOWN.test(t) || r.title ? headSect(r.title ? t.replace(/^\d+\s+/, '') : t) || (r.big ? 'new' : '') : ''; };
    let low = 0; const unsure = (r) => { if (r && r.odd) for (const i of out.items.slice(low)) if (i.state === 'sure') { i.state = 'check'; i.why = 'The count was hard to read'; i.src = r.cells.map((c) => c.t).join('  '); } for (; low < out.items.length; low++) { const i = out.items[low]; if (r && r.low && i.state === 'sure') { i.state = 'check'; i.why = 'Hard to read in the picture'; i.src = r.cells.map((c) => c.t).join('  '); }
      if (r && r.headq && i.state === 'sure') { i.state = 'check'; i.why = 'This may be a heading, not gear'; i.src = r.cells.map((c) => c.t).join('  '); }
      if (r && r.guess && i.state === 'sure') { i.state = 'check'; i.why = i.ch ? `No heading says so, but ${i.ch} looks like a channel` : `${i.qty} may be a channel number, not a count`; i.src = r.cells.map((c) => c.t).join('  '); } } };
    let before = null, live = false, was = ''; numbered(rows, isHead);
    for (const r0 of shorten(rows)) {
            unsure(before);
      // Typed lists only get this without a heading of their own. A picture's headings can be misread or lost.
      if (before && before.ends && live) { sect = was; T = null; }
      if (r0.starts) { live = false; if (sect !== 'inputs' && !(T && T.kind === 'inputs') && (r0.scan || !T && (!sect || sect === 'new'))) { live = !r0.scan; was = sect; sect = 'inputs'; T = null; } }
      r0.guess = live ? r0.maybe : r0.doubt && !T && (!sect || sect === 'new'); if (sect === 'monitors') r0.headq = false; before = r0;
      const cells = r0.cells.map((c) => ({ ...c, t: tidy(c.t) })), full = cells.filter((c) => c.t); if (!full.length && !r0.sheet) { continue; }
      let r = { ...r0, cells: r0.tbl ? cells : full }; const line = full.map((c) => c.t).join('  ').slice(0, 600); if (r.scan && !/\d/.test(line) && line.replace(/[^\p{L}]/gu, '').length < 3 && full.every((c) => c.t.length < 2)) continue; // a stray mark
      if (/^[•●▪■◦·*➢–-]$/.test(line)) { dot = true; continue; } // a bullet that landed on its own line
      if (dot) { r.bullet = true; dot = false; }
      if (/^(example|tip|how to use)s?\s*:/i.test(line)) continue;
      if (r.sheet) { sect = ''; T = null; last = null; if (!line) continue; }
      if (T && (T.tbl || r.tbl) && T.tbl !== r.tbl) T = null;
      if (r.scan && full.length > 1) { // a heading, or the start of a list, with a stray mark beside it
        const say = full.filter((c) => c.t.length > 2 || /\d/.test(c.t)), big = say.length === 1 && say[0]; if (big && !/\d/.test(big.t) && headSect(big.t) && (r.big || !/[a-z]/.test(big.t))) { r = { ...r, cells: [big] }; full.splice(0, full.length, big); }
        else if (T && T.kind === 'inputs' && say.length && /^\W*\d{1,3}\s*[x×]\s+[a-z]/i.test(say[0].t)) { r = { ...r, cells: say }; full.splice(0, full.length, ...say); }
      }
      if (r.scan && T && T.kind === 'inputs' && /^\W*\d{1,3}\s*[x×]\s+[a-z]/i.test(full[0].t)) { T = null; sect = ''; }
      if (T && T.notes && !r.tbl && !(r.big && !r.scan)) {
        // What's typed can be a little higher than the label beside it, and go on for more lines.
        const o = byColumn(r, T), near = (a) => a && a.y != null && Math.abs(r.y - a.y) < (r.h || 10) * 1.3;
        if (!T.last && LABEL.test(o.topic || '')) { out.rows++; const high = !o.detail && near(T.high) ? T.high.t : ''; if (T.high && !high) topic(out, T.on, T.high.t); T.high = null; T.on = o.topic; topic(out, T.on, o.detail || high); if (/^other$/i.test(T.on)) T.last = true; continue; }
        if (!o.topic && o.detail) { if (T.high) topic(out, T.on, T.high.t); T.high = { t: o.detail, y: r.y }; continue; }
      }
      const h = header(r.cells, r.scan); if (h) { T = h; T.tbl = r.tbl; T.sect = sect; T.notes = h.kind === 'topic' && ownNotes(rows, r0.at); last = null; continue; }
      if (!r.tbl && /^\W*[•●▪■◦·*–-]\W*$/.test(full[0].t) && full.length > 1) { r = { ...r, bullet: true, big: false, cells: r.cells.slice(1) }; full.shift(); }
      if (full.length === 1) {
        const own = full[0].t; if (!title && !r.sheet && (r.big || !out.items.length && !/[a-z]/.test(own) && /[A-Z]{3}/.test(own)) && !headSect(own) && !/^(technical|tech)?\s*rider\b/i.test(own)) title = own;
        const inside = T && !r.tbl && full[0].x > T.cols[0].x + 6 && !(r.scan && /^(monitors?|lighting|lights|backline|staging|power|video)$/i.test(own)); // a cell of the table, however large its type
        const hs = inside ? '' : isHead({ ...r, cells: full }); if (hs) { if (hs === 'new' && r.scan && /^\W?\d{1,2}\W{0,2}\s[a-z]/i.test(line)) out.left.push(line); sect = hs; T = null; // 'new' is a heading StageM doesn't know: what follows can be anything
          const g = guess(full[0].t, sect); if (g && ['kit', 'piano', 'keys'].includes(g.base) && /kit|set|piano/i.test(full[0].t)) C.gear({ item: full[0].t.replace(/:$/, '') }, sect, line); continue; }
      }
      if (T) {
        const o = byColumn(r, T, r.tbl), keys = Object.keys(o); out.rows++;
        // The rest of a cell that didn't fit on one line.
        if (!r.tbl && last && keys.length === 1 && !['ch', 'qty', 'mix'].includes(keys[0]) && last.y != null && r.y - last.y < last.h * 1.6 && !qtyOf(line).said) { const it = last.it, k = { source: 'name', item: 'name', who: 'name', mic: 'make', make: 'make', notes: 'notes' }[keys[0]]; if (it && k) it[k] = cut(`${it[k] || ''} ${o[keys[0]]}`.trim(), 200); continue; }
        if (!r.tbl && full.length === 1 && full[0].t.split(' ').length > 9) { T = null; } else {
          const n = out.items.length;
          if (r.scan && o.ch) { const m = o.ch.match(/\d{1,2}(\s*[-/&]\s*\d{1,2})?/); o.ch = m ? m[0] : ''; } // stray marks beside the channel
          if (T.kind === 'inputs') C.input(o); else if (T.kind === 'mons') C.mon(o);
          else if (T.kind === 'gear') { C.gear(o, SECTS[T.sect] ? T.sect : '', line); const it = out.items[n]; if (it && QUIET.includes(T.sect) && T.sect !== 'other' && it.state === 'sure') { it.state = 'check'; it.why = 'Found in another part of the rider'; } }
          else if (T.kind === 'fixtures') fixtures.push(o); else if (T.kind === 'contacts') { if (o.name || o.phone || o.email) out.contacts.push({ role: o.role || '', name: o.name || '', phone: o.phone || '', email: o.email || '' }); }
          else if (T.kind === 'sched') { const w = o.what || o.item || o.notes; if (o.time && w) out.sched.push({ time: o.time, what: w }); } else if (T.kind === 'topic') topic(out, o.topic, o.detail);
          else if (T.kind === 'kv' && /^\d{1,2}$/.test(o.detail || '') && guess(o.item, 'staging') && !/^steps$/i.test(o.item)) C.gear({ item: o.item, qty: o.detail }, 'staging', line);
          // Lone numbers are the first thing to get lost in a picture.
          const it = out.items[n], gone = r.scan && it && it.state === 'sure' && (T.kind === 'gear' && T.cols.some((c) => c.k === 'qty') && !o.qty ? 'count' : T.kind === 'inputs' && !it.ch ? 'channel' : ''); if (gone) { it.state = 'check'; it.why = `The ${gone} was hard to read`; it.src = line; }
          const who = r.scan && it && it.state === 'sure' && (T.kind === 'inputs' && T.cols.some((c) => c.k === 'source') && !o.source && !o.item && !o.name ? 'source' : T.kind === 'mons' && !o.who && !o.source && !o.item && !o.name ? 'position' : T.kind === 'mons' && (guess(`${o.type || ''} ${o.make || ''}`, 'monitors') || guess(o.who || '', 'monitors') || {}).sect !== 'monitors' ? 'type' : ''); if (who) { it.state = 'check'; it.why = `The ${who} was hard to read`; it.src = line; }
          if (['inputs', 'mons', 'kv'].includes(T.kind) && out.items.length === n && /[a-z]{3}/i.test(line) && (T.kind !== 'kv' || o.detail && guess(o.item, ''))) out.left.push(line);
          last = { it: out.items.length > n ? out.items[out.items.length - 1] : null, y: r.y, h: r.h || 10 }; continue;
        }
      }
      if (QUIET.includes(sect) && sect !== 'other') {
        if (['hosp', 'crew'].includes(sect)) out.text[sect] = cut([out.text[sect], line].filter(Boolean).join('\n'), 3000);
        const q = qtyOf(line); if (q.said && line.length < 200 && guess(q.rest, '')) out.left.push(line); // gear in an odd place: it's offered, not added
        continue;
      }
      const had = out.items.length + out.left.length + prose.length, lost = () => { if (out.items.length + out.left.length + prose.length === had && (real || r.tbl) && /[a-z]{3}/i.test(line)) out.left.push(line); };
      // "Wedges    4", or "4    Wedges"
      const real = SECTS[sect] ? sect : '', nums = full.map((c) => /^\(?[x×]?\s*\d{1,3}\s*[x×]?\)?$/i.test(c.t));
      if (full.length === 2 && nums[0] !== nums[1] && !(r.scan && nums[1] && qtyOf(full[0].t).said)) { const a = full[nums[0] ? 1 : 0].t, n = parseInt(full[nums[0] ? 0 : 1].t.replace(/\D/g, ''), 10), g = guess(a, real); if (real === 'inputs' && nums[0]) { C.input({ ch: String(n), source: a }); out.rows++; continue; } if (g || real) { C.gear({ item: a, qty: n }, real, line); if (r.scan && nums[0]) bare(out.items[out.items.length - 1], line, real); out.rows++; continue; } }
      // A table with no headings: "4 | Wedge | L-Acoustics X15"
      if (full.length > 2 && nums[0] && !nums[1]) {
        const n = parseInt(full[0].t.replace(/\D/g, ''), 10), rest = full.slice(1).map((c) => c.t);
        if (real === 'inputs') { if (r.tbl || r.scan) { const at = r.tbl ? rest.findIndex((t, k) => k && /\b(stand|boom|clip)\b/i.test(t)) : -1, st = at > 0 ? rest.splice(at, 1)[0] : ''; C.input({ ch: String(n), source: rest[0], mic: rest[1], stand: st, notes: rest.slice(2).join(' ') }); out.rows++; continue; } }
        else if (r.scan && real === 'monitors' && !/x/i.test(full[0].t) && (guess(rest[1], 'monitors') || {}).sect === 'monitors') { C.mon({ mix: String(n), who: rest[0], type: rest[1], notes: rest.slice(2).join(' ') }); out.rows++; continue; }
        else if (real || guess(rest[0], '')) { C.gear({ item: rest[0], qty: n, make: rest[1], notes: rest.slice(2).join(' ') }, real, line); if (r.scan) bare(out.items[out.items.length - 1], line, real); out.rows++; continue; }
        else { out.left.push(line); continue; }
      }
      if (real === 'inputs' && !r.tbl) { // an input list typed without a table: "1 Kick Beta 52", "1. Kick - Beta 52"
        const m = line.match(/^(?:ch(?:annel)?\.?\s*)?(\d{1,2}(?:\s*[-/&]\s*\d{1,2})?)[\s.,):–-]+(\D.*)$/i);
        if (m && !/^\s*[x×]\s/i.test(m[2])) { const p = m[2].split(/\s{2,}|\s[-–—|]\s|\t|:\s/).map(tidy).filter(Boolean); const k = p.length > 1 ? p : m[2].split(/\s+(?=(?:shure|sennheiser|akg|audix|neumann|rode|beta|sm\s?\d|e\s?\d{3}|km\s?\d|md\s?\d|d\s?112|di\b|xlr\b))/i); C.input({ ch: m[1], source: k[0], mic: k[1], stand: /stand|boom|clip/i.test(k[2] || '') ? k[2] : '', notes: k.slice(/stand|boom|clip/i.test(k[2] || '') ? 3 : 2).join(' ') }); out.rows++; continue; }
      }
      for (const c of full) for (const part of split(c.t)) one(part, real, r);
      lost();
    }
    if (T && T.high) topic(out, T.on, T.high.t); unsure(before); out.cut = !!rows.cut;
    // Channels in a picture that don't follow on, such as 9, 10, 1, 12: one of them was misread.
    if (rows.some((r) => r.scan)) {
      const L = out.items.filter((i) => i.sect === 'inputs' && /^\d/.test(i.ch)).map((it) => { const n = it.ch.match(/\d+/g).map(Number); return { it, a: n[0], b: n[n.length - 1] }; }); let top = 0;
      // A channel that was lost, with the ones around it leaving just enough room: 9, ?, 11. It stays marked.
      const all = out.items.filter((i) => i.sect === 'inputs'); for (let k = 0; k < all.length; k++) if (!all[k].ch && all[k].why === 'The channel was hard to read') { let e = k; while (e < all.length && !all[e].ch) e++; const last = (i) => { const m = i && String(i.ch).match(/^(\d+)(?:\D+(\d+))?$/); return m ? [+m[1], +(m[2] || m[1])] : null; }, a = k ? last(all[k - 1]) : [0, 0], b = last(all[e]); if (a && b && b[0] - a[1] === e - k + 1) for (let i = k; i < e; i++) { all[i].ch = String(a[1] + 1 + i - k); all[i].why = `The channel was hard to read. ${all[i].ch} fits between the ones around it`; } k = e; }
      // Channels nearly always follow on. Where most do, a gap can be a row that wasn't read.
      if (L.length > 3) { const gap = L.filter((c, k) => k && c.a > L[k - 1].b + 1 && c.a < L[k - 1].b + 4), on = L.filter((c, k) => k && c.a === L[k - 1].b + 1).length, say = (c, from) => { if (c.it.state !== 'sure') return; const to = c.a - 1; c.it.state = 'check'; c.it.why = `Channel${from < to ? 's' : ''} ${from}${from < to ? `${to - from > 1 ? ' to' : ' and'} ${to}` : ''} ${from < to ? 'are' : 'is'} missing before this one. Compare the list with the photo`; }; if (on >= (L.length - 1) * .7) { if (L[0].a > 1 && L[0].a < 4) say(L[0], 1); if (gap.length < 3) for (const c of gap) say(c, L[L.indexOf(c) - 1].b + 1); } }
      // 5, 6, 74: a line of the table read as a digit, or a real jump, such as a talkback on 17. It's only changed when nothing else fits.
      L.forEach((c, k) => { const was = k ? L[k - 1].b : 0, next = L[k + 1]; if (k > 1 && c.a === c.b && c.a > was + 9 && L[k - 1].a === L[k - 2].b + 1 && c.it.ch.length > String(was + 1).length && c.it.ch.includes(String(was + 1)) && !(next && next.a === c.a + 1)) { c.it.state = 'check'; if (next && next.a === was + 2) { c.it.why = `Channel read as ${c.it.ch}, but ${was + 1} fits between the ones around it`; c.it.ch = String(was + 1); c.a = c.b = was + 1; } else c.it.why = `Channel ${was + 1} would come next, so ${c.it.ch} may be misread`; } });
      L.forEach((c, k) => { const next = L[k + 1], odd = c.a <= top || c.b < c.a || next && c.b >= next.a && next.a > top; if (!odd) top = c.b; else if (next && c.a === c.b && next.a === top + 2 && String(top + 1).includes(c.it.ch)) { c.it.state = 'check'; c.it.why = `Channel read as ${c.it.ch}, but ${top + 1} fits between the ones around it`; c.it.ch = String(++top); } else if (c.it.state === 'sure') { c.it.state = 'check'; c.it.why = `Channel ${c.it.ch} is out of order, so it may be misread`; } });
    }
    if (rows.some((r) => r.scan)) for (const i of out.items) { const n = i.name.replace(/[^\p{L}\p{N}]/gu, ''); if (i.state === 'sure' && (n.length < 3 || /^[^\p{L}\p{N}]|[£€$§\\{}<>|]/u.test(i.name)) && !/^(di|pa|oh|gt|bv|hh|sd|bd|tb|mc|dj|tv)$/i.test(n)) { i.state = 'check'; i.why = 'Hard to read in the picture'; } }
    // Slips that keep coming back, and can't be anything else in an input list.
    if (rows.some((r) => r.scan)) for (const i of out.items) if (i.sect === 'inputs') { i.name = i.name.replace(/^Share\b/, 'Snare').replace(/ LL$/, ' L'); i.make = i.make.replace(/^MDA(?=421)/, 'MD').replace(/^MD42$/, 'MD421').replace(/^Reta(?= ?\d)/, 'Beta'); if ((/^[A-Z]$|^e(?=.*\d)(?!\d{3}[a-z]?$)\w{3}$|\w[&%$§@#*]\d/i.test(i.make) || /[a-z][&%$§@#*]\d/i.test(i.name)) && i.state === 'sure') { i.state = 'check'; i.why = 'The mic was hard to read'; } }
    // "6 Wedges" under an input list that ends at 4.
    { let n = 0; for (const i of out.items) if (i.sect === 'inputs' && /^\d+$/.test(i.ch)) { if (n > 1 && +i.ch !== n + 1 && i.state === 'sure' && !i.make && isGear(i.name)) { i.state = 'check'; i.why = `${i.ch} may be a count, not a channel`; } n = +i.ch; } }
    // Letters with accents, and very large counts, are more often misread than meant.
    if (rows.some((r) => r.scan)) for (const i of out.items) if (i.state === 'sure' && (i.qty > 40 || i.sect === 'inputs' && /^[A-Z]{1,2}\p{Ll}?$/u.test(i.make) && /[^\x00-\x7f]/.test(i.make))) { i.state = 'check'; i.why = i.qty > 40 ? 'The count is unusually high' : 'The mic was hard to read'; }
    // "Overhead" right beside "Overhead R", with no "Overhead L" anywhere: its letter was probably lost.
    if (rows.some((r) => r.scan)) { const L = out.items.filter((i) => i.sect === 'inputs'), key = (i) => i.name.toLowerCase(); L.forEach((i, k) => { const has = (s) => L.some((o) => key(o) === `${key(i)} ${s}`), one = has('l') !== has('r') && (has('l') ? 'l' : 'r'); if (one && i.state === 'sure' && [L[k - 1], L[k + 1]].some((o) => o && key(o) === `${key(i)} ${one}`)) { i.state = 'check'; i.why = `This may be ${i.name} ${one === 'l' ? 'R' : 'L'}`; } }); }
    // In an input list where nearly every row has a mic, one without probably lost it.
    if (rows.some((r) => r.scan)) { const L = out.items.filter((i) => i.sect === 'inputs'), no = L.filter((i) => !i.make); if (L.length > 4 && no.length && no.length < L.length * .35) for (const i of no) if (i.state === 'sure') { i.state = 'check'; i.why = 'No mic was read for this one'; } }
    if (told.length > 1) for (const [it, t] of untold) if (it.state === 'sure') { it.state = 'check'; it.why = 'The count was hard to read'; it.src = t; }
    // "3 Lead vocal": in a picture whose headings or lines were lost, that can be a channel as well as a count.
    function bare(it, t, real) { if (it && it.state === 'sure' && it.qty > 1 && /^\W*\d{1,3}\s+[a-z]/i.test(t) && !/^\W*\d{1,3}\s*[x×]\s/i.test(t) && (!real || real === 'inputs' || real === 'monitors')) { it.state = 'check'; it.why = `${it.qty} may be a ${real === 'monitors' ? 'mix' : 'channel'} number, not a count`; it.src = t; } }
    function one(t, real, r) {
      const words = t.split(/\s+/).length, q = qtyOf(t), g = guess(q.rest, real), listed = (words <= 14 || q.said && words <= 40 && nameOf(q.rest).name.split(' ').length <= 5) && (q.said || r.bullet || r.tbl || real) && !/[.!?]\s+[A-Z]/.test(t) && !(/[.]$/.test(t) && words > 6 && !q.said) && !/\b(must|shall|should|will|please|provides?|requires?|needs?|is|are|has|have)\b/i.test(q.rest);
      if (listed && (g || real && (q.said || r.bullet))) { const n = out.items.length; C.gear({ item: t }, real || g.sect, t); const it = out.items[n]; if (it && r.scan) { (q.said ? told : untold).push([it, t]); bare(it, t, real); } if (it && NEVER.test(t)) { it.state = 'off'; it.why = 'The rider may say no to this'; } else if (it && !q.said && !real) { it.state = 'check'; it.why = it.why || 'Found in a line of text'; } return; }
      if (g || words > 14) prose.push([t, real]); else if (q.said || r.bullet) out.left.push(t);
    }
    // Sentences: only things with a number in front of them, and only if no list already has them.
    const seen = new Set(out.items.map((i) => i.base));
    for (const [t, real] of prose) for (const m of t.matchAll(/(?<![\w.,'’-])(\d{1,2}|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve)(?:\s*[x×]\s*|\s+)(?:\(\d+\)\s*)?((?:[\w'’/-]+\s+){0,3}?[\w'’/-]+)/gi)) {
      const at = t.slice(m.index + m[0].length - m[2].length), phrase = tidy(at.split(/[,.;:()]|\s(?:and|or|with|for|on|at|to|in|is|are|must|should|will|per|from)\s/i)[0]); if (NOTQTY.test(phrase)) continue;
      const g = guess(phrase, real); if (!g || seen.has(g.base) || phrase.split(' ').length > 6) continue; seen.add(g.base);
      const no = NEVER.test(t.slice(Math.max(0, m.index - 40), m.index)); const n = out.items.length; C.gear({ item: g.hit ? phrase.slice(0, phrase.toLowerCase().indexOf(g.hit) + g.hit.length) : phrase, qty: WORDS[m[1].toLowerCase()] || m[1] }, g.sect, t); const it = out.items[n]; if (it && it.state !== 'off') { it.state = no ? 'off' : 'check'; it.why = no ? 'The rider may say no to this' : 'Found in a sentence'; }
    }
    // A sentence that names gear, but gave none: offered at the end, so nothing goes missing without a word.
    for (const [t, real] of prose) { const g = guess(t, real); if (g && !out.items.some((i) => i.base === g.base) && !NEVER.test(t)) out.left.push(cut(t, 200)); }
    // A list of single lights only counts when the rider has no totals for them.
    if (fixtures.length && !out.items.some((i) => i.sect === 'lighting' && !/truss|bar|tower|stand|desk|haz|dimmer/i.test(i.name))) { const by = new Map(); for (const f of fixtures) { const n = tidy(f.type || f.fixture); if (n) by.set(n, (by.get(n) || 0) + 1); } for (const [n, q] of by) C.gear({ item: n, qty: q }, 'lighting', n); }
    if (!out.act && title && title.length < 60 && !headSect(title)) out.act = title.replace(/\s*[-–—:|]?\s*(tech(nical)?\s*)?rider.*$/i, '').trim();
    return finish(out);
  }
  /* "2x SM58, 1x Beta 52 and 3 DIs" is three things; "Kick, snare" is left alone. */
  function split(t) { const p = t.split(/\s*(?:[,;+]|\band\b|&)\s*(?=\(?(?:\d{1,2}\s*(?:[x×]\s*)?|two |three |four |an? )[a-z])/i); return p.length > 1 && p.filter((x) => qtyOf(x).said).length >= p.length - 1 && t.split(/\s+/).length <= 30 && !/\b(must|shall|should|will|please|provides?|requires?|needs?)\b/i.test(t) ? p : [t]; }

  /* StageM's own form (the wizard, or the fillable PDF), where every answer has its place. */
  function fromForm(f) {
    const C = collector(), { out } = C, s = f.show || {};
    for (const k of ['act', 'event', 'date']) out[k] = tidy(s[k]);
    for (const c of f.contacts || []) if (tidy(c.name) || tidy(c.phone) || tidy(c.email)) out.contacts.push({ role: tidy(c.role), name: tidy(c.name), phone: tidy(c.phone), email: tidy(c.email) });
    for (const r of f.inputs || []) C.input(r);
    for (const r of f.monitors || []) C.mon(r);
    for (const k of ['backline', 'pa', 'lighting', 'video', 'staging', 'power']) for (const r of f[k] || []) C.gear(r, k, '');
    for (const i of out.items) if (i.state === 'off') { i.state = 'check'; } // it was asked for by hand, so keep it
    for (const [k, v] of Object.entries(f.notes || {})) if (String(v || '').trim()) out.text[k] = String(v).trim();
    out.rows = out.items.length;
    return finish(out);
  }

  /* Same thing twice becomes one with a bigger count. Channels and mixes stay apart. */
  function finish(out) {
    const by = new Map(), items = [];
    for (const i of out.items) { const k = [i.sect, i.base, i.name.toLowerCase(), i.ch || '', i.mix || '', i.make.toLowerCase(), i.w || '', i.h || ''].join('|'), o = by.get(k); if (o && !(i.sect === 'inputs' && i.ch)) o.qty = Math.min(200, o.qty + i.qty); else { by.set(k, i); items.push(i); } }
    const order = Object.keys(SECTS); out.items = items.map((i, n) => [i, n]).sort((a, b) => order.indexOf(a[0].sect) - order.indexOf(b[0].sect) || a[1] - b[1]).map((x) => x[0]); out.left = [...new Set(out.left)];
    if (out.items.length > 400 || out.left.length > 300) out.cut = true;
    out.items = out.items.slice(0, 400); out.left = out.left.slice(0, 300);
    return out;
  }

  /* Two lists next to each other in a picture, such as two sheets of paper: where the second one starts. In a table, the
     lines on both sides belong together. In two lists, the one on the right has headings or counts of its own. */
  function beside(items) {
    const h = items.map((i) => i.h).sort((a, b) => a - b)[items.length >> 1] || 10, wide = typed(items), L = linesOf(items).map((l) => cellsOf(l, wide)), all = L.flat(), starts = all.filter((c) => /^\W{0,3}\d{1,3}\s*[x×]\s*[a-z]/i.test(c.t) || headSect(c.t) && !COLS.some(([, re]) => re.test(c.t.toLowerCase())) || /^\d{1,2}[.)]?\s+[a-z]{3}/i.test(c.t));
    for (const s of starts.sort((a, b) => a.x - b.x)) {
      const at = s.x - h * 1.2, right = all.filter((c) => c.x >= at), left = all.filter((c) => c.x < at), own = starts.filter((c) => Math.abs(c.x - s.x) < h * 5 && c.x >= at);
      if (left.length < 3 || own.length < 3 || left.filter((c) => c.x + c.w > at).length > Math.max(1, left.length * .1) || own.length < right.filter((c) => c.t.length > 3).length * .3 || !own.some((c) => headSect(c.t))) continue;
      if (L.some((l) => l.some((c) => c.x < at) && l.some((c) => c.x >= at) && header(l, true) && l.some((c) => c.x >= at && COLS.some(([, re]) => re.test(c.t.toLowerCase()))))) continue;
      return at;
    }
    return 0;
  }
  const linesOf = (items) => { const lines = []; for (const i of [...items].sort((a, b) => a.y - b.y || a.x - b.x)) { const l = lines[lines.length - 1]; if (l && Math.abs(l.y - i.y) < Math.max(l.h, i.h) * .45) { l.items.push(i); l.h = Math.max(l.h, i.h); } else lines.push({ y: i.y, h: i.h, items: [i] }); } return lines; };
  /* In a picture, a lone word or number can be placed a bit too high or low. It goes back into the row beside it, if there's a gap for it there and the rows are far enough apart to be sure. */
  const mendLines = (lines) => {
    const full = lines.filter((l) => l.items.length > 1), gaps = full.slice(1).map((l, n) => l.y - full[n].y).filter((g, n) => g > full[n].h * .8).sort((a, b) => a - b), pitch = gaps[gaps.length >> 2] || 0;
    const fits = (a, b) => a.items.every((i) => b.items.every((k) => i.x >= k.x + k.w || k.x >= i.x + i.w));
    for (const l of [...lines].sort((a, b) => a.items.length - b.items.length)) {
      const reach = Math.min(l.h * .85, pitch * .45), near = lines.filter((o) => o !== l && o.items.length && o.items.length >= l.items.length && Math.abs(o.y - l.y) < reach && fits(l, o)).sort((a, b) => Math.abs(a.y - l.y) - Math.abs(b.y - l.y))[0];
      if (!l.items.length || l.items.length > 2 || !near) continue;
      for (const i of l.items) i.conf = Math.min(i.conf, 55);
      near.items.push(...l.items); near.h = Math.max(near.h, l.h); l.items = [];
    }
    return lines.filter((l) => l.items.length);
  };
  /* Every letter of a typewriter font is as wide as the next, and so are its spaces: they're wider than in other fonts and don't start a new column. */
  const typed = (items) => { const w = items.filter((i) => i.s.length > 3).map((i) => i.w / i.s.length).sort((a, b) => a - b), mid = w[w.length >> 1]; return w.length > 7 && w.filter((v) => Math.abs(v - mid) < mid * .07).length > w.length * .8 ? mid : 0; };
  const cellsOf = (l, wide = 0) => { const cells = []; for (const i of l.items.sort((a, b) => a.x - b.x)) { const c = cells[cells.length - 1], gap = c ? i.x - (c.x + c.w) : 0; if (c && gap < Math.max(l.h * .85, wide * 1.75)) { c.t += (gap > l.h * .12 && !/\s$/.test(c.t) && !/^\s/.test(i.s) ? ' ' : '') + i.s; c.w = Math.max(c.w, i.x + i.w - c.x); } else cells.push({ t: i.s, x: i.x, w: i.w }); } return cells; };
  /* Words on a PDF page -> rows. */
  function pdfRows(pages) {
    const hs = pages.flat().map((i) => i.h).sort((a, b) => a - b), mid = hs[hs.length >> 1] || 10, rows = [];
    pages.forEach((all, p) => {
      // Letters in a picture vary in height, table lines turn into bars, and a 1 can look like an l.
      const scan = !!all.scan, items = scan ? all.map((i) => ({ ...i, s: /^[lI]$/.test(i.s) ? '1' : i.s.replace(/^[|_[\]{}~]+|[|_[\]{}~]+$/g, '').replace(/^OH([LR])$/, 'OH $1') })).filter((i) => i.s) : all;
      if (scan) { const at = beside(items); if (at) { const half = (f) => { const l = all.filter((i) => f(i.x)); l.scan = true; l.noisy = all.noisy; l.faint = all.faint; return l; }; const two = pdfRows([half((x) => x < at), half((x) => x >= at)]); rows.push(...two.map((r) => ({ ...r, page: p, y: r.y + p * 1e5, sheet: false }))); return; } }
      const wide = scan ? typed(items) : 0, lines = scan ? mendLines(linesOf(items)) : linesOf(items);
      const tall = lines.map((l) => l.h).sort((a, b) => a - b), usual = tall[tall.length >> 1] || 10;
      for (const l of lines) {
        const cells = cellsOf(l, wide);
        let odd = false;
        // The edge of the paper can be read as a 1, far out in front of "2 x Guitar amp". The count is the number beside the x.
        if (scan && cells.length > 1 && /^\W*[\dlI|]{1,2}\W*$/.test(cells[0].t) && /^\W{0,2}\d{1,3}\s*[x×]\s*[a-z]/i.test(cells[1].t) && cells[1].x - cells[0].x > l.h * 2) { cells.shift(); odd = true; }
        // Headings close together, "Ch Instrument Mic/DI", are still headings of their own.
        if (scan && l.items.length > cells.length && l.items.filter((i) => COLS.some(([, re]) => re.test(i.s.toLowerCase()))).length >= Math.max(3, l.items.length * .6)) cells.splice(0, cells.length, ...l.items.map((i) => ({ t: i.s, x: i.x, w: i.w })));
        // "8 x LED par" can come out as "8 Xx LED par", or with the count in a cell of its own.
        if (scan) { const n = /^\W{0,2}\d{1,3}$/.test(cells[0].t) && cells.length > 1 && /^[x×](\s+[a-z]|$)/i.test(cells[1].t) ? (/^.$/.test(cells[1].t) ? 2 : 1) : /^\W{0,2}\d{1,3}\s*[x×]$/i.test(cells[0].t) && cells.length > 1 ? 1 : 0; if (n) { let e = n; while (e < cells.length && (n < 2 || e > 1) && cells[e].x - cells[e - 1].x - cells[e - 1].w < l.h * 2.5) e++; const all = cells.splice(0, e); cells.unshift({ t: all.map((c) => c.t).join(' '), x: all[0].x, w: all[e - 1].x + all[e - 1].w - all[0].x }); } // wide spaces, as on a typewriter
          if (cells.length > 1 && /^\d{1,3}\s*[x×]{1,2}$/i.test(cells[0].t)) { cells[1] = { ...cells[1], t: `${cells[0].t} ${cells[1].t}`, x: cells[0].x }; cells.shift(); } for (const c of cells) c.t = c.t.replace(/\b(drum|side|front)(\s+)[£f][il145]?[1l]{2}(?![\w])/i, '$1$2fill').replace(/\be[cbG](?=0\d\b)/, 'e6').replace(/\bHagzer\b/, 'Hazer').replace(/\be(\d)[oO](?=\d\b)/, (m, d) => `e${d}0`).replace(/^(\d{1,3}\s*[x×])\s+[x×]\s+(?=[a-z]{3})/i, '$1 ').replace(/^A(?=(full|pair|single|suitable|professional|complete|minimum|standard)\b)/, 'A ').replace(/^(\d{1,3})\s*[x×]{1,2}\s+(?=\S)/i, '$1 x ');
          // "4 x Wedge" read as "Ax Wedge": a number that looks like a letter. It's a guess, so it's always marked.
          const m = cells[0].t.match(/^([AaIilBSsZzOoTq&g])(\s?[xX×]\s+)(?=[A-Za-z]{3})/); if (m && !/^lx$/i.test(m[0].trim())) { odd = true; cells[0].t = ({ A: 4, a: 4, I: 1, i: 1, l: 1, T: 1, B: 8, S: 5, s: 5, Z: 2, z: 2, '&': 8, g: 9, q: 9 }[m[1]] || 1) + ' x ' + cells[0].t.slice(m[0].length); } }
        // "x Drum kit": the count in front was lost.
        if (scan && /^[x×]\s+[a-z]{3}/i.test(cells[0].t)) { odd = true; cells[0].t = cells[0].t.replace(/^[x×]\s+/i, '1 x '); }
        rows.push({ page: p, cells, odd, big: l.h > (scan ? usual * 1.25 : mid * 1.18), scan, low: scan && (all.faint || l.items.some((i) => i.conf < (all.noisy ? 78 : 60))), bullet: /^\s*[•●▪■◦·*➢–-]\s*\S/.test(cells[0].t), y: p * 1e5 + l.y, h: l.h });
      }
    });
    // Page headers and footers: the same words at the same height on several pages.
    const key = (r) => `${r.cells.map((c) => c.t).join(' ').replace(/\d+/g, '#')}@${Math.round((r.y - r.page * 1e5) / 4)}`, on = new Map();
    for (const r of rows) { const k = key(r); on.set(k, (on.get(k) || new Set()).add(r.page)); }
    return rows.filter((r) => on.get(key(r)).size < 2 || header(r.cells, r.scan));
  }
  /* Typed or pasted text. Tabs, bars and runs of spaces are columns. */
  function textRows(text) {
    const all = String(text).slice(0, 2e6).replace(/\r\n?/g, '\n').split('\n'), L = all.slice(0, 5000), out = []; let block = 0; out.over = all.length > L.length;
    for (const l0 of L) { const l = l0.slice(0, 20000), t = l.trimEnd(); if (!t.trim() || /^[\s|:+=-]+$/.test(t)) { if (!t.trim()) block++; continue; }
      const big = /^#{1,4}\s/.test(t), s = t.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, ''), bar = (s.match(/\|/g) || []).length > 1, tab = s.includes('\t');
      const parts = bar ? s.replace(/^\s*\||\|\s*$/g, '').split('|') : tab ? s.split('\t') : s.trim().split(/\s{3,}/);
      if (bar || tab) out.push({ cells: parts.map((x) => ({ t: x })), tbl: `t${block}` });
      else { let x = 0; const cells = parts.map((p) => { const at = l.indexOf(p, x); x = at + p.length; return { t: p, x: at * 6, w: p.length * 6 }; }); out.push({ cells, big, bullet: /^\s*[•●▪*–-]\s/.test(s), y: out.length * 12, h: 10 }); } }
    return out;
  }
  return { SECTS, FALLBACK, guess, guessInput, qtyOf, sizeOf, fromRows, fromForm, pdfRows, textRows };
})();
