// 리캡에 나오는 언어: 화면과 카드의 글, 날짜와 숫자 적는 법. 글은 assets/lang의 json에 있고, 거기 없는 언어는 recap.json의 text로 받는다
import fs from 'node:fs';
const DIR = new URL('../assets/lang/', import.meta.url), rd = n => JSON.parse(fs.readFileSync(new URL(n + '.json', DIR), 'utf8'));
export const LANGS = fs.readdirSync(DIR).map(f => f.replace('.json', ''));
const known = tag => { const { language, script } = new Intl.Locale(tag).maximize(), n = language == 'zh' ? `zh-${script}` : language; return LANGS.includes(n) ? n : null; };
export const lang = (tag = 'ko', text) => {
  let base; try { base = known(tag); } catch { throw Error(`모르는 언어 표시예요: ${tag}. en, ja, zh-Hant, pt-BR 꼴로 적어 주세요.`); }
  const en = rd('en'), miss = base ? [] : Object.keys(en).filter(k => !text?.[k]); if (miss.length) throw Error(`${tag} 글이 아직 없어요. assets/lang/en.json을 옮겨 recap.json의 text에 넣어 주세요. 없는 것: ${miss.join(', ')}`);
  const T = { ...en, ...(base ? rd(base) : {}), ...text }, ko = base == 'ko', tight = /^(ja|zh)/.test(tag), clean = s => s.replace(/\s+/g, ' ').replace(/ /g, tight ? '' : ' '), utc = d => new Date(d + 'T00:00:00Z');
  const t = (k, v = {}) => T[k].replace(/\{(\w+)\}/g, (_, n) => v[n]), num = v => v.toLocaleString(ko ? 'en-US' : tag), unit = (v, u, k) => ko ? `${num(v)}${k}` : clean(new Intl.NumberFormat(tag, { style: 'unit', unit: u, unitDisplay: 'long' }).format(v));
  const md = new Intl.DateTimeFormat(tag, { month: 'long', day: 'numeric', timeZone: 'UTC' }), kd = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`;
  return { tag, base, ko, T, t, num, days: v => unit(v, 'day', '일'), hours: v => unit(v, 'hour', '시간'), minutes: v => unit(v, 'minute', '분'),
    // 큰 글자의 수. 한국어는 소수점 없이 읽히는 말로 적는다
    big: n => { if (!ko) return clean(new Intl.NumberFormat(tag, { notation: 'compact', compactDisplay: 'long', maximumSignificantDigits: 3 }).format(n)); const m = Math.round(n / 1e4); if (m < 1e4) return `${m}만`; const e = Math.floor(m / 1e4), c = Math.floor(m % 1e4 / 1e3); return e >= 100 || !c ? `${e}억` : `${e}억 ${c}천만`; },
    date: d => ko ? kd(d) : clean(md.format(utc(d))), span: (a, b) => ko ? `${kd(a)}부터 ${kd(b)}까지` : tight ? `${clean(md.format(utc(a)))}${/^ja/.test(tag) ? 'から' : '至'}${clean(md.format(utc(b)))}` : clean(md.formatRange(utc(a), utc(b))),
    list: L => ko ? L.join('와 ') : new Intl.ListFormat(tag, { type: 'conjunction' }).format(L),
    // 큰 글자는 대문자로 놓는다. 소문자는 키가 들쭉날쭉해 줄을 채우면 모양이 무너진다. 한국어 리캡은 적은 그대로 둔다
    up: s => ko ? s : s.toLocaleUpperCase(tag) };
};
