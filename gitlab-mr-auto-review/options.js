const $ = (id) => document.getElementById(id);

chrome.storage.sync.get({ auto: true }, (cfg) => {
  $('auto').checked = cfg.auto;
  // 单独取：历史版本可能存过空串，空串等同未设置
  chrome.storage.sync.get('rulesText', (d) => {
    $('rules').value = d.rulesText?.trim() || DEFAULT_RULES.join('\n');
  });
});

$('save').onclick = () => {
  chrome.storage.sync.set(
    { auto: $('auto').checked, rulesText: $('rules').value.trim() || DEFAULT_RULES.join('\n') },
    () => {
      $('status').textContent = '已保存，刷新 MR 页面生效';
      setTimeout(() => ($('status').textContent = ''), 2500);
    }
  );
};
