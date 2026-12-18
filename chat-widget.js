(function () {
  const store = window.AI_CHAT_STORE || 'camellia';
  const history = [];
  const css = document.createElement('style');
  css.textContent = `
    #ai-btn{position:fixed;right:16px;bottom:16px;z-index:9999;background:var(--accent-deep,#8E3355);color:var(--on-accent,#fff);border:1px solid var(--rose,#E9A9BC);border-radius:999px;padding:12px 18px;font:600 15px var(--sans,system-ui);cursor:pointer;box-shadow:0 8px 24px rgba(75,42,54,.28)}
    #ai-btn:hover{filter:brightness(1.07)}
    #ai-btn:focus-visible{outline:2px solid var(--gold,#9A7B34);outline-offset:2px}
    #ai-box{position:fixed;right:16px;bottom:72px;z-index:9999;width:min(360px,calc(100vw - 32px));height:480px;max-height:calc(100vh - 100px);display:none;flex-direction:column;background:var(--surface,#fff);color:var(--text,#4B2A36);border:1px solid var(--rose,#E9A9BC);border-radius:16px;overflow:hidden;font:15px var(--sans,system-ui);box-shadow:0 12px 32px rgba(75,42,54,.22)}
    #ai-head{padding:12px 14px;background:var(--blush,#F9DDE4);color:var(--accent-deep,#8E3355);font-weight:700;display:flex;justify-content:space-between}
    #ai-close{background:none;border:0;color:inherit;font-size:18px;cursor:pointer}
    #ai-msgs{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
    .ai-msg{padding:9px 11px;border-radius:12px;max-width:88%;white-space:pre-wrap}
    .ai-user{align-self:flex-end;background:var(--accent,#B4466B);color:var(--on-accent,#fff)}.ai-bot{align-self:flex-start;background:var(--surface-soft,#FDF0EE)}
    #ai-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line,rgba(75,42,54,.16))}
    #ai-input{flex:1;padding:10px;border-radius:10px;border:1px solid var(--rose,#E9A9BC);background:var(--surface,#fff);color:var(--text,#4B2A36)}
    #ai-send{background:var(--accent-deep,#8E3355);color:var(--on-accent,#fff);border:0;border-radius:10px;padding:10px 14px;font-weight:700;cursor:pointer}`;
  document.head.appendChild(css);
  const btn = document.createElement('button'); btn.id = 'ai-btn'; btn.textContent = 'Customer Service';
  const box = document.createElement('div'); box.id = 'ai-box';
  box.innerHTML = `<div id="ai-head"><span>Customer Service</span><button id="ai-close" aria-label="Close">×</button></div><div id="ai-msgs"></div><form id="ai-form"><input id="ai-input" placeholder="Ask about sizing, shipping, gifts..." autocomplete="off"><button id="ai-send">Send</button></form>`;
  document.body.append(btn, box);
  const msgs = box.querySelector('#ai-msgs'), input = box.querySelector('#ai-input');
  function add(text, who) { const d = document.createElement('div'); d.className = 'ai-msg ' + (who === 'user' ? 'ai-user' : 'ai-bot'); d.textContent = text; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; }
  function canOpen() { return store !== 'outlaw' || window.ageGatePassed === true; }
  btn.onclick = () => { if (!canOpen()) { alert('Please confirm you are 18+ first.'); return; } box.style.display = box.style.display === 'flex' ? 'none' : 'flex'; input.focus(); };
  box.querySelector('#ai-close').onclick = () => box.style.display = 'none';
  box.querySelector('#ai-form').onsubmit = async (e) => {
    e.preventDefault(); const message = input.value.trim(); if (!message) return;
    input.value = ''; add(message, 'user');
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, store, history }) });
      const data = await r.json(); const reply = data.reply || 'Sorry, please email support with your order number.';
      add(reply, 'assistant'); history.push({ role: 'user', text: message }, { role: 'assistant', text: reply });
    } catch { add('Sorry, chat is unavailable right now. Please email support.', 'assistant'); }
  };
})();
