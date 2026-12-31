// 이 컴퓨터에서 기록을 스스로 찾는다. count.mjs의 look과 gather --auto, --claude가 부른다
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const has = (...p) => fs.existsSync(path.join(...p)), ls = d => { try { return fs.readdirSync(d); } catch { return []; } }, real = L => [...new Set(L.filter(Boolean).filter(p => has(p)).map(p => fs.realpathSync(p)))];
const rows = (t, only) => t.split('\n').flatMap(l => { if (!l || (only && !l.includes(only))) return []; try { return [JSON.parse(l)]; } catch { return []; } });
const unzip = (...a) => { const r = spawnSync('unzip', a, { encoding: 'utf8', maxBuffer: 2 ** 29 }); return r.error || r.status > 1 ? null : r.stdout; };
const inside = z => (unzip('-Z1', z) ?? '').split('\n').filter(n => /(^|\/)conversations[^/]*\.json$/.test(n));
// 내보낸 파일. zip이면 풀지 않고 안의 대화 파일만 읽는다
export const exported = p => { if (!/\.zip$/i.test(p)) return [].concat(JSON.parse(fs.readFileSync(p, 'utf8'))); const N = inside(p); if (!N.length) throw Error(`${path.basename(p)}에서 대화 파일을 못 찾았어요. 압축을 풀 수 있으면 풀어서 conversations.json을 넘겨 주세요.`); return N.flatMap(n => JSON.parse(unzip('-p', p, n.replace(/[[\]*?\\]/g, '\\$&')))); };
// 토큰 기록 하나를 가리키는 표시. 두 계정이 같은 컴퓨터를 읽거나 폴더를 베껴 두었어도 토큰을 한 번만 세게 한다
export const spot = s => crypto.createHash('sha256').update('recap|' + s).digest('base64url').slice(0, 12);
// 그해에 쓴 토큰. 클로드 코드의 /stats와 같이 보낸 것, 받은 것, 다시 읽은 것을 모두 더한다. 대화 파일은 30일 뒤 지워지므로 지난 날은 stats-cache.json에서, 그 뒤는 대화 파일에서 센다
export const claudeTokens = (home, year, dayOf) => { let C = null; try { C = JSON.parse(fs.readFileSync(path.join(home, 'stats-cache.json'), 'utf8')); } catch { } const D = Array.isArray(C?.dailyModelTokens) ? C.dailyModelTokens : null, from = D && (Date.parse(C.countedBefore) || Date.parse(C.lastComputedDate) + 864e5) || 0; let n = 0, unread = 0, gap = null; const got = new Set;
  for (const q of from ? D : []) if (q.date?.startsWith(`${year}-`)) for (const v of Object.values(q.tokensByModel ?? {})) n += +v || 0;
  let files = []; try { files = fs.readdirSync(path.join(home, 'projects'), { recursive: true }).map(String).filter(f => f.endsWith('.jsonl')); } catch { } let first = Infinity;
  for (const f of files) { const p = path.join(home, 'projects', f); try { if (fs.statSync(p).mtimeMs < from) continue; for (const r of rows(fs.readFileSync(p, 'utf8'), '"usage"')) { const u = r.type == 'assistant' && r.message?.usage, t = Date.parse(r.timestamp); if (!u || !(t >= from) || r.message.model == '<synthetic>') continue; const k = `${r.message.id}|${r.requestId}`; if (r.message.id && (got.has(k) || !got.add(k))) continue; first = Math.min(first, t); if (dayOf(t).startsWith(`${year}-`)) n += (u.input_tokens ?? 0) + (u.output_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0); } } catch { unread++; } }
  // 통계가 오래전에 멈췄거나 없으면, 지워진 대화의 토큰은 알 수 없다
  if (!from) gap = first < Infinity ? `${dayOf(first)} 이전은 몰라요` : null; else if (first - from > 7 * 864e5) gap = `${dayOf(from)}부터 ${dayOf(first)}까지는 몰라요`;
  return { id: spot(C?.firstSessionDate ?? os.hostname() + home), n, unread, gap }; };
export const look = () => { const H = os.homedir(), D = path.join(H, 'Downloads'), dot = k => ls(H).filter(n => n.startsWith(k)).map(n => path.join(H, n)), down = ls(D);
  return { 클로드코드: real([process.env.CLAUDE_CONFIG_DIR, ...dot('.claude')]).filter(p => has(p, 'history.jsonl') || has(p, 'projects')), 코덱스: real([process.env.CODEX_HOME, ...dot('.codex')]).filter(p => has(p, 'sessions') || has(p, 'archived_sessions') || has(p, 'history.jsonl')),
    내보낸파일: [...down.filter(n => /^conversations.*\.json$/.test(n)), ...down.filter(n => /\.zip$/i.test(n) && inside(path.join(D, n)).length)].map(n => path.join(D, n)), 핸드오프: down.filter(n => /^recap-handoff-.*\.json$/.test(n)).map(n => path.join(D, n)) }; };
// 클로드 코드 폴더 하나. 터미널에서 친 말은 history.jsonl에, 데스크톱 앱과 편집기에서 친 말은 projects의 대화 파일에만 남는다
export const claude = home => { const out = [], known = new Set, H = path.join(home, 'history.jsonl'), P = path.join(home, 'projects'); let auto = 0, unread = 0;
  if (fs.existsSync(H)) for (const r of rows(fs.readFileSync(H, 'utf8'))) { if (r.sessionId) known.add(r.sessionId); out.push({ t: r.timestamp, say: r.display, where: path.basename(r.project ?? ''), id: r.sessionId }); }
  for (const d of ls(P)) for (const n of ls(path.join(P, d))) { if (!n.endsWith('.jsonl') || known.has(n.slice(0, -6))) continue; let R; try { R = rows(fs.readFileSync(path.join(P, d, n), 'utf8'), '"type":"user"'); } catch { unread++; continue; }
    for (const r of R) { if (r.type != 'user' || r.isMeta || r.isSidechain || r.isCompactSummary || known.has(r.sessionId)) continue; const c = r.message?.content, s = typeof c == 'string' ? c : Array.isArray(c) && !c.some(x => x.type == 'tool_result') ? c.filter(x => x.type == 'text').map(x => x.text).join('\n') : ''; if (!s.trim()) continue;
      // 스크립트가 부른 대화(sdk-…)는 사람이 친 말이 아니다
      if (!/^(cli|claude-desktop|claude-vscode)$/.test(r.entrypoint ?? '')) { auto++; continue; } out.push({ t: r.timestamp, say: s, where: path.basename(r.cwd ?? ''), id: r.sessionId }); } }
  return { says: out, auto, unread }; };
