# Chrome Plugins

个人使用的 Chrome 扩展集合。

## 扩展列表

| 扩展 | 说明 |
|---|---|
| [gitlab-mr-auto-review](./gitlab-mr-auto-review) | 按 glob 规则自动把 GitLab MR 中的指定文件标记为 Viewed |

## gitlab-mr-auto-review

在 GitLab 的 Merge Request 页面按规则批量勾选「Viewed」，免去逐个点开再手动标记。适用于自建 GitLab 实例，匹配所有 `https://*/*/-/merge_requests/*` 路径。

### 功能

- **规则标记**：按 glob 规则匹配文件路径，命中的文件自动勾选 Viewed。默认规则如 `**/*.md`、`**/pom.xml`、`**/*Test.java`、`*-common/**/thrift/*.java`，可在选项页自定义。
- **自动生效**：进入 MR 页面即自动执行；也可在选项页关闭，改为点击扩展图标手动执行一次。
- **只勾不撤**：每个文件只自动勾选一次，之后手动取消不会被勾回。
- **虚拟滚动兼容**：持续监听 DOM 变化，滚动加载出来的新文件同样会被处理。

### 安装

1. 打开 `chrome://extensions`，开启「开发者模式」。
2. 点击「加载已解压的扩展程序」，选择 `gitlab-mr-auto-review` 目录。

### 规则语法

| 写法 | 含义 |
|---|---|
| `**` | 匹配任意层级目录 |
| `*` | 匹配单层目录内任意字符 |
| `?` | 匹配单个字符 |

示例：`**/*.md`、`**/pom.xml`、`**/*Test.java`、`*-common/**/thrift/*.java`。

### 权限与隐私

- 仅申请 `storage` 权限，无任何网络请求，不收集、不上传任何数据。
- 内容脚本注入所有 `https://*/*/-/merge_requests/*` 页面：因为自建 GitLab 实例地址不固定，扩展需要覆盖所有 HTTPS 站点的 MR 路径。脚本只读取页面上的文件路径、点击「Viewed」勾选框，不读取或外传其他页面内容。
- 自定义规则通过 `chrome.storage.sync` 保存，会随浏览器账号同步到云端。

### 开发与测试

```bash
node gitlab-mr-auto-review/glob.test.js   # glob 匹配逻辑单测
```

DOM 行为测试：用浏览器打开 `gitlab-mr-auto-review/content.test.html`，页面显示 `PASS` 即通过。

## 许可证

[MIT License](./LICENSE)
