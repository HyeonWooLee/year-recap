// 코덱스에 남은 기록에서 사람이 친 말만 꺼낸다. count.mjs의 gather --codex가 부른다
//   sessions, archived_sessions: 대화마다 파일 하나(.jsonl, 오래되면 .jsonl.zst). 자리와 시각이 정확하다
//   history.jsonl: 터미널에서 친 말. 대화 파일이 지워진 것만 여기서 채운다
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
const rows = t => t.split('\n').flatMap(l => { try { return l ? [JSON.parse(l)] : []; } catch { return []; } });
// 편집기에서 물으면 앞에 열린 파일 목록 따위가 저절로 붙는다. 사람의 말은 이 제목 뒤에 있다
const own = s => s.split(/^## My request for Codex:/m).pop().trim();
const said = p => p?.type == 'user_message' ? p.message : p?.type == 'item_completed' && p.item?.type == 'UserMessage' ? (p.item.content ?? []).filter(x => x.type == 'text').map(x => x.text).join('\n') : null;
// 대화 파일의 token_count는 처음부터의 합이라 앞 값과의 차이를 더한다. 갈라 나온 대화는 앞 대화의 합에서 이어지므로 그만큼 뺀다
const spent = (R, had) => { let last = 0; const out = [], all = new Set; for (const r of R) { const v = r.payload?.type == 'token_count' && r.payload.info?.total_token_usage?.total_tokens; if (!(v > 0)) continue; all.add(v); const add = v >= last ? v - last : v; last = v; if (add && !had?.has(v)) out.push([Date.parse(r.timestamp), add]); } return { out, all }; };
export const codex = (home, use = () => { }) => {
  if (!fs.existsSync(home)) throw Error(`코덱스 기록 자리가 없어요: ${home}`);
  const S = new Map; let unread = 0, auto = 0;
  for (const d of ['sessions', 'archived_sessions']) { const at = path.join(home, d); if (!fs.existsSync(at)) continue;
    for (const n of fs.readdirSync(at, { recursive: true }).map(String).sort()) { if (!/\.jsonl(\.zst)?$/.test(n)) continue;
      const id = /([0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})\.jsonl/.exec(n)?.[1]; let R; try { const b = fs.readFileSync(path.join(at, n)); R = rows((n.endsWith('.zst') ? zlib.zstdDecompressSync(b) : b).toString()); } catch { unread++; continue; }
      const m = R.find(r => r.type == 'session_meta')?.payload ?? {}, says = [];
      for (const r of R) { const s = r.type == 'event_msg' ? said(r.payload) : null, t = Date.parse(r.timestamp); if (s && !says.some(q => q.raw == s && Math.abs(q.t - t) < 2000)) says.push({ t, raw: s, say: own(s) }); }
      // 다른 프로그램이 부른 대화와 코덱스가 스스로 나눠 맡긴 대화는 사람이 친 말이 아니다
      const bot = ['exec', 'mcp'].includes(m.source) || (m.source && typeof m.source == 'object' && !m.source.custom) || (m.thread_source && m.thread_source != 'user'); if (bot) auto += says.length;
      const k = m.id ?? id ?? n; if (!S.has(k)) S.set(k, { id: k, where: path.basename(m.cwd ?? ''), from: m.forked_from_id, says, bot, tok: spent(R), R: m.forked_from_id ? R : null }); } }
  for (const q of S.values()) for (const [t, n] of q.R ? spent(q.R, S.get(q.from)?.tok.all).out : q.tok.out) use(t, n);
  // 갈라 나온 대화는 앞 대화의 말을 베껴 갖고 시작할 수 있다. 똑같이 시작하는 만큼은 이미 센 말이다
  const out = []; for (const q of S.values()) { if (q.bot) continue; const p = S.get(q.from)?.says ?? []; let i = 0; while (i < p.length && q.says[i]?.raw == p[i].raw) i++; for (const s of q.says.slice(i)) out.push({ t: s.t, say: s.say, where: q.where, id: q.id }); }
  const h = path.join(home, 'history.jsonl'); if (fs.existsSync(h)) for (const r of rows(fs.readFileSync(h, 'utf8'))) if (!S.has(r.session_id)) out.push({ t: r.ts * 1000, say: own(String(r.text ?? '')), where: '', id: r.session_id });
  return { says: out, unread, auto };
};
