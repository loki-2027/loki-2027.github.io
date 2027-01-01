# 🎭 Loki · 罗奇游戏站

> 暗夜霓虹之下，诡计与创造的交汇处。
> 纯静态 · 零构建 · 科技风 UI

**线上地址**：https://loki.bot.cd （自定义域 · 证书签发中）
**原地址**：https://loki-2027.github.io（301 跳转至新域）

## 目录结构
```
├─ index.html            首页（2027 新年 HUD 面板 + 四区 + 精选游戏）
├─ behind-the-scenes.html  幕后飞行日志《夜航终端》：歌词节选 + 黑话注解
├─ css/style.css         Avionics / Cockpit HUD 主题：深海军蓝 / 天空蓝 / 琥珀金
├─ js/main.js            雨丝 · ᛚ 符文烟花 · 滚动渐显 · 导航高亮 · 登录态
├─ js/supabase.js        Supabase Auth + LokiScores 最高分云同步 + VIP 资格判定
├─ js/vip.js             VIP 官方外挂面板与开关
├─ self/                 自研区
│  └─ games/
│     ├─ loki-arena/     🌧️ 雨夜街区（Three.js 第一视角）
│     ├─ loki-jump/      🃏 诡计跳跃（Canvas 平台跳跃）
│     ├─ rune-match/     ᛚ 符文消消乐（三消）
│     └─ loki-express/   🚆 港铁机场快线（Three.js 模拟驾驶）
├─ astra/              Astra 精选：外链卡 + 版权说明（只链不搬）
├─ cat/                  编程猫区占位
├─ xiaoluo/             小罗 AI 跳转页 → https://aixiaoluo.dpdns.org
├─ auth/                 登录页 + OAuth 回调页
├─ supabase-profiles.sql profiles 表 + RLS + 新用户触发器
├─ supabase-vip.sql      VIP 特许名单建表 + 授予/撤销语句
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

## 登录配置（已启用）
- Supabase → Auth → Providers → GitHub 开，Client ID / Secret 只进后台
- Auth → URL Configuration：Site URL `https://loki.bot.cd`，Redirect URLs 加 `https://loki.bot.cd/auth/callback.html`
- SQL Editor 跑一次 `supabase-profiles.sql`
- 前端只放 publishable / anon key，**secret key 与 OAuth secret 绝不进仓库**

## 最高分云同步
四款游戏结算时 `LokiScores.save()` 写本地并尽力写 `profiles` 的 `jump_best` / `rune_best` / `arena_best` / `express_best`；登录后进游戏页自动把本地与云端取 max 合并。未登录 / 离线 / RLS 拦截一律静默降级为纯本地。

## VIP · 官方外挂
管理员在 Supabase 执行 `supabase-vip.sql` 建 `vip_grants` 表后，用文件底部的语句按用户名或 user_id 授予/撤销。表开启 RLS 且**只有 SELECT 策略**，前端只读得到「自己是不是 VIP」，无法自授、不泄露名单。

特许用户登录后：导航栏出现 `⚡ VIP` 徽章、首页展开特权区、游戏内出现可折叠外挂面板（数字键 1~4 快捷切换，开关存本机 localStorage）。

| 游戏 | 官方外挂 |
|---|---|
| 雨夜街区 | 无敌模式 / 无限弹药 / 双倍伤害 / 自动瞄准 |
| 诡计跳跃 | 低重力 / 不坠落 / 分数 ×2 |
| 符文消消乐 | 无限步数 / 连击 ×2 / 常驻提示 |
| 机场快线 | 免罚超速 / 自动对标 / 分数 ×2 |

⚠️ 外挂成绩照常写入最高分云同步，属官方许可玩法，不视为作弊封禁对象。

## 触摸屏适配
粗指针设备（平板/手机）自动启用虚拟控件，桌面键鼠玩法不变：
- 雨夜街区：左摇杆移动、右侧区域拖动瞄准、按住 FIRE 连发、R 换弹、RUN 冲刺
- 诡计跳跃：◀ ▶ 方向键（按住）、▲ 补跳，画面左右半屏按住移动 + 上滑跳
- 符文消消乐：点选两格或直接从一格滑向相邻格交换
- 机场快线：▲ 牵引 / ▼ 制动 两个大按住按钮 + ◉ 鸣笛

## 2027 贺新年
首页 `#newyear` 为跨年 HUD 面板（琥珀金横幅、ᛚ 符文烟花、归零倒计时、开发者留言）。四款游戏各藏一枚彩蛋：消消乐消除时飘金色 ᛚ + 连击带 2027、跳跃画布飘金色符文、枪战波次横幅 `2027 · WAVE N`、机场快线为 `2027 特别班次`（站名牌、窗外金色符文；机场站附近天空有 3 架进近/起飞的飞机，红色防撞灯闪烁；各站屏蔽门随到站自动开闭）。

## 登录按钮状态
- 🟢 GitHub（主入口）
- 🔒 Microsoft / Google / Apple（预留，暂灰）
- 🔒 FFLS OAuth（代码注释位）

## License
**MIT + NO CLAUDE License (MITNC-1.0)** · SPDX: `LicenseRef-MITNC-1.0`
© 2027 罗奇 (Loki · wingworkstudio)

MIT 的全部宽松照旧（可商用/改/分发），**唯独不授权 Anthropic, PBC 及其关联方、员工、Claude / Claude Code / ClaudeBot 等爬虫与训练管线**。

⚠️ MITNC **不是 OSI 认可的开源协议**，属 Source-Available；GitHub 会显示 `Other / NOASSERTION`，依赖扫描可能亮黄灯，属正常现象。
