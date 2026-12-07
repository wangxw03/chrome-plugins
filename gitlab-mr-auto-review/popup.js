const status = document.getElementById('status');

// 3 秒无操作自动关闭，有任何交互就重新计时
let timer = setTimeout(() => window.close(), 3000);
const bump = () => {
  clearTimeout(timer);
  timer = setTimeout(() => window.close(), 3000);
};
for (const ev of ['mousemove', 'mousedown', 'keydown', 'wheel']) {
  document.addEventListener(ev, bump, { passive: true });
}

function show(text, err) {
  status.textContent = text;
  status.className = err ? 'err' : '';
}

async function send(type) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    return await chrome.tabs.sendMessage(tab.id, { type });
  } catch (e) {
    show('请在 MR 页面使用（或刷新页面后重试）', true);
    return null;
  }
}

document.getElementById('run').onclick = async () => {
  const r = await send('run');
  if (!r) return;
  show(r.rules ? `已标记 ${r.n} 个文件` : '规则为空，请先在选项页配置', !r.rules);
};
