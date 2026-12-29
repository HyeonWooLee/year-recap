// 이 컴퓨터에서 기록을 스스로 찾는다. count.mjs의 look과 gather --auto, --claude가 부른다
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const has = (...p) => fs.existsSync(path.join(...p)), ls = d => { try { return fs.readdirSync(d); } catch { return []; } }, real = L => [...new Set(L.filter(Boolean).filter(p => has(p)).map(p => fs.realpathSync(p)))];
const rows = (t, only) => t.split('\n').flatMap(l => { if (!l || (only && !l.includes(only))) return []; try { return [JSON.parse(l)]; } catch { return []; } });
const unzip = (...a) => { const r = spawnSync('unzip', a, { encoding: 'utf8', maxBuffer: 2 ** 29 }); return r.error || r.status > 1 ? null : r.stdout; };
const inside = z => (unzip('-Z1', z) ?? '').split('\n').filter(n => /(^|\/)conversations[^/]*\.json$/.test(n));
// 내보낸 파일. zip이면 풀지 않고 안의 대화 파일만 읽는다
export const exported = p => { if (!/\.zip$/i.test(p)) return [].concat(JSON.parse(fs.readFileSync(p, 'utf8'))); const N = inside(p); if (!N.length) throw Error(`${path.basename(p)}에서 대화 파일을 못 찾았어요. 압축을 풀 수 있으면 풀어서 conversations.json을 넘겨 주세요.`); return N.flatMap(n => JSON.parse(unzip('-p', p, n.replace(/[[\]*?\\]/g, '\\$&')))); };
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
