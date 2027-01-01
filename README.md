# 🎭 Loki · 罗奇游戏站

> 暗夜霓虹之下，诡计与创造的交汇处。
> 纯静态 · 零构建 · 科技风 UI

**线上地址**：https://loki-2027.github.io

## 目录结构
```
├─ index.html            首页（四区 + 精选游戏 + 科技风动效）
├─ css/style.css         Cyberpunk 主题：霓虹青紫 / 玻璃拟态 / 动态网格 / 扫描线
├─ js/main.js            雨丝 · 滚动渐显 · 导航高亮 · 登录态
├─ js/supabase.js        Supabase Auth 封装（填 key 即启用 GitHub 登录）
├─ self/                 自研区
│  └─ games/
│     ├─ loki-arena/     🌧️ 雨夜街区（Three.js 第一视角）
│     ├─ loki-jump/      🃏 诡计跳跃（Canvas 平台跳跃）
│     └─ rune-match/     ᛚ 符文消消乐（三消）
├─ astra/              Astra 精选：外链卡 + 版权说明（只链不搬）
├─ cat/  xiaoluo/      分区占位
├─ auth/                 登录页 + OAuth 回调页
├─ LICENSE               MITNC-1.0（MIT + NO CLAUDE）
└─ .nojekyll             确保 GitHub Pages 不吞下划线目录
```

## 本地预览
```bash
cd loki-site
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 部署（GitHub Pages）
1. 仓库名必须为 `loki-2027.github.io`
2. 把本目录**内容**推到 `main` 根目录
3. Settings → Pages → Deploy from a branch → `main` / `/root` → Save
4. 1~3 分钟后访问 https://loki-2027.github.io

## 启用 GitHub 登录（可选）
1. 建 Supabase 项目 → 抄 `Project URL` + `anon public key`
2. GitHub → Settings → Developer settings → OAuth Apps → 新建
   - 回调：`https://xxxx.supabase.co/auth/v1/callback`
3. Supabase → Auth → Providers → GitHub → 填 Client ID + Secret
4. 填 `js/supabase.js` 顶部两行常量 → 推送

⚠️ 前端只放 `anon key`，**service_role key 绝不可进仓库**。

## 登录按钮状态
- 🟢 GitHub（主入口）
- 🔒 Microsoft / Google / Apple（预留，暂灰）
- 🔒 FFLS OAuth（代码注释位）

## License
**MIT + NO CLAUDE License (MITNC-1.0)** · SPDX: `LicenseRef-MITNC-1.0`
© 2027 罗奇 (Loki · wingworkstudio)

MIT 的全部宽松照旧（可商用/改/分发），**唯独不授权 Anthropic, PBC 及其关联方、员工、Claude / Claude Code / ClaudeBot 等爬虫与训练管线**。

⚠️ MITNC **不是 OSI 认可的开源协议**，属 Source-Available；GitHub 会显示 `Other / NOASSERTION`，依赖扫描可能亮黄灯，属正常现象。
