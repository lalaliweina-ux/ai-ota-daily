# AI 与 OTA 竞品动态日报

面向航旅产品与设计团队的每日代表性情报站：优先追踪高热度 AI 新功能首发，并统一归集国内外核心 OTA 平台的新产品功能动向。

## 核心特性

- **全量收集 + 首页精选 Top 10**：每日从四大可信渠道收集约 20~25 条高价值动态，首页重点呈现最具代表性的精选 Top 10（不足 10 条不硬凑），同时支持一键展开当期全量收录及按分类库检索。
- **极简双分类（AI 优先）**：仅划分为 `✦ AI 内容` 与 `🎯 OTA 竞品动态` 两大板块，剔除航司水文与冗余筛选项。
- **Skill 定向控源**：由 `skills/ai-ota-daily-curator/SKILL.md` 严格控制四大指定信源渠道（各大官方账号、高关注度微信公众号白名单、小红书官方与真机实测、海外官方 Release Notes）。
- **真实界面实拍**：采用线上 H5 / Web 实时页面截图，拒绝滞后的应用商店上架宣传海报。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `data/platforms.json` | 平台与品牌元数据 |
| `data/source-registry.json` | 四大信源渠道与公众号白名单配置 |
| `data/reports/YYYY-MM-DD.json` | 每期日报结构化数据源 |
| `skills/ai-ota-daily-curator/SKILL.md` | 每日采集、信源过滤与刷新控制 Skill |
| `scripts/build.cjs` | 数据校验与静态站点 `site/data.js` 构建脚本 |
| `scripts/capture_live_pages.cjs` | 线上 H5 / Web 实时界面截图脚本 |
| `site/` | 可直接部署发布的纯静态前端目录（GitHub Pages / Vercel / 任意静态托管） |
| `tests/` | 数据结构与校验单元测试 |

## 本地运行与构建

```bash
node --test tests/lib.test.cjs   # 运行数据与规则校验测试
node scripts/build.cjs           # 构建更新 site/data.js
python3 -m http.server 8790 --directory site
```
