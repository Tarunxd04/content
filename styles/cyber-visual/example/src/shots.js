// Cyber Visual example shots: What Happens on Unsecured Public Wi-Fi.
import { C, seg, eo, eob } from './core/lib.js';
import { L } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const shots = [], cues = [];
  const add = (s) => shots.push(s);
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const cut = (i) => Math.max(0, L(i) - 0.1);

  {
    add({
      id: 'S01', at: 0, cam: [540, 680], zoom: 0.08, note: 'Hook: Open Wi-Fi shield warning',
      draw(lt, d, t) {
        K.hudBg(t, C.amber);
        K.chip('PUBLIC_WIFI // OPEN', 540, 320, C.panel, C.amber, eob(seg(lt, 0.05, 0.35)));
        K.shield(540, 680, 1.35 * eob(seg(lt, 0.15, 0.5)), 'warning');
      },
    });
    cue(0.2, 'pop');
  }

  {
    const st = cut(1);
    const nodes = [
      { x: -290, y: 80, label: 'LAPTOP' },
      { x: 0, y: -120, label: 'ROUTER' },
      { x: 290, y: 80, label: 'WEB' },
    ];
    add({
      id: 'S02', at: st, cam: [540, 660], zoom: 0.06, note: 'Unencrypted packets through router',
      draw(lt, d, t) {
        K.hudBg(t, C.cyan);
        K.networkGraph(540, 660, nodes, [[0, 1, false], [1, 2, false]], t * 1.4, -1);
      },
    });
    cue(st, 'whoosh');
  }

  {
    const st = cut(2);
    const nodes = [
      { x: -290, y: 90, label: 'YOU' },
      { x: 0, y: -140, label: 'SNIFFER' },
      { x: 290, y: 90, label: 'SERVER' },
    ];
    add({
      id: 'S03', at: st, cam: [540, 660], zoom: 0.09, note: 'MITM intercept + alert',
      draw(lt, d, t) {
        K.hudBg(t, C.red);
        K.networkGraph(540, 620, nodes, [[0, 1, true], [1, 2, true]], t * 1.8, 1);
        K.alertBanner('MITM INTERCEPT DETECTED', 540, 980, eob(seg(lt, 0.35, 0.65)));
      },
    });
    cue(st, 'whoosh'); cue(st + 0.35, 'alarm', { dur: 1.2 });
  }

  {
    const st = cut(3);
    add({
      id: 'S04', at: st, cam: [540, 660], zoom: 0.08, note: 'HTTPS + VPN lock',
      draw(lt, d, t) {
        K.hudBg(t, C.green);
        K.chip('TLS 1.3 + VPN TUNNEL', 540, 320, C.panel, C.green, eob(seg(lt, 0.05, 0.35)));
        K.lockIcon(540, 680, 1.5 * eob(seg(lt, 0.2, 0.55)), true, C.green);
      },
    });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop');
  }

  {
    const st = cut(4);
    add({
      id: 'S05', at: st, cam: [540, 660], zoom: 0.06, note: 'Encrypted terminal payload',
      draw(lt, d, t) {
        K.hudBg(t, C.green);
        K.terminal(540, 660, 860, 420, 'PACKET CAPTURE', [
          'src: 10.8.0.2 -> dst: 443',
          'cipher: AES-256-GCM',
          'payload: 9f8a7c1e44b0... [LOCKED]',
          'status: PROTECTED',
        ], eo(seg(lt, 0.1, 0.9)));
      },
    });
    cue(st, 'whoosh');
  }

  return { shots, cues };
}
