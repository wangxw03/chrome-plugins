// glob: ** 跨目录，* 不跨目录，? 单字符
function globToRe(glob) {
  let re = '';
  let g = glob.trim();
  if (g.startsWith('**/')) {
    re = '(?:.*/)?';
    g = g.slice(3);
  }
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*') {
      if (g[i + 1] === '*') {
        re += '.*';
        i++;
      } else {
        re += '[^/]*';
      }
    } else if (c === '?') {
      re += '[^/]';
    } else {
      re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp('^' + re + '$');
}

if (typeof chrome !== 'undefined' && chrome.runtime && !window.__mrAutoReview) {
  window.__mrAutoReview = true;

  // 每个路径只自动勾一次：用户手动取消勾选后不会被立刻勾回去
  const done = new Set();
  const fileSelector = '.diff-file[data-path], diff-file[data-file-data]';
  let rules = null;
  let observer = null;

  const loadRules = () =>
    new Promise((resolve) => {
      chrome.storage.sync.get({ rulesText: DEFAULT_RULES.join('\n') }, (cfg) => {
        const text = cfg.rulesText.trim() || DEFAULT_RULES.join('\n');
        rules = text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .map(globToRe);
        resolve(rules);
      });
    });

  function run(reset) {
    if (reset) done.clear();
    let n = 0;
    for (const file of document.querySelectorAll(fileSelector)) {
      // 用 data-path 而非 data-qa-file-name：后者在 deleted 文件上会带 " deleted" 后缀
      let path = file.dataset.path;
      if (file.dataset.fileData) {
        const diffFileData = JSON.parse(file.dataset.fileData);
        path = diffFileData.new_path || diffFileData.old_path;
      }
      if (!path || done.has(path) || !rules.some((r) => r.test(path))) continue;
      const cb = file.querySelector('input[data-testid="fileReviewCheckbox"], input[data-viewed-checkbox]');
      if (!cb || cb.checked || cb.disabled) continue;
      done.add(path);
      cb.click();
      n++;
    }
    return n;
  }

  // 虚拟滚动下新文件滚动才进 DOM，所以需要持续监听。
  // 节流到 200ms：diff 页 DOM 变化极频繁，每帧扫描整棵树不值得
  function activate() {
    if (observer) return;
    let timer = null;
    observer = new MutationObserver(() => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        run(false);
      }, 200);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    run(false);
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type !== 'run') return;
    (async () => {
      if (!rules) await loadRules();
      const seen = document.querySelectorAll(fileSelector).length;
      const n = run(true);
      if (rules.length) activate();
      sendResponse({ n, rules: rules.length, seen });
    })();
    return true;
  });

  chrome.storage.sync.get({ auto: true }, (cfg) => {
    if (!cfg.auto) return;
    loadRules().then((r) => r.length && activate());
  });
}
