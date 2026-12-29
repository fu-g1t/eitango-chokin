// 単語リスト（words.enc）は合言葉で暗号化してある。最初の1回だけ合言葉を聞き、鍵をこの端末に覚える
window.getWords = async () => {
  const K = 'eitango-key', b64 = { to: a => btoa(String.fromCharCode(...new Uint8Array(a))), from: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)) };
  navigator.storage?.persist?.().catch(() => {});
  const r = await fetch('words.enc'); if (!r.ok) throw 0;
  const d = new Uint8Array(await r.arrayBuffer()), salt = d.slice(0, 16), iv = d.slice(16, 28), body = d.slice(28);
  const open = async raw => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']), body)));
  const saved = localStorage.getItem(K);
  if (saved) try { return await open(b64.from(saved)); } catch {}
  return new Promise(done => {
    const app = document.querySelector('#app');
    app.innerHTML = '<div class="wrap" style="max-width:480px"><h1>英単語ちょきん</h1><section class="card"><h2>合言葉を入力</h2><p id="lm" style="margin-top:8px">この端末では最初の1回だけです。</p><form id="lf"><input id="lp" aria-label="合言葉" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><button class="hot big">開く</button></form></section></div>';
    document.querySelector('#lf').addEventListener('submit', async e => {
      e.preventDefault(); e.stopPropagation(); const m = document.querySelector('#lm'); m.textContent = '確認しています…';
      const p = document.querySelector('#lp').value.toLowerCase().replace(/[^a-z0-9]/g, '');
      try {
        const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(p), 'PBKDF2', false, ['deriveBits']);
        const raw = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, base, 256);
        const w = await open(raw); localStorage.setItem(K, b64.to(raw)); done(w);
      } catch { m.textContent = '合言葉がちがいます。'; }
    });
  });
};
