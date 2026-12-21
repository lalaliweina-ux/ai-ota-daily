# 每日执行手册（AI 内容与 OTA 竞品动态）

核心定位：**每日全渠道收集约 20~25 条高价值动态，并从中严选最具代表性的精选 Top 10 在首页重点展示（不足不硬凑）。优先追踪高热度一手 AI 新功能，并统一收集国内外核心 OTA 平台的新产品功能动向。不收航空公司动态，不用滞后商店宣传图。**

完整采集规则请以 [skills/ai-ota-daily-curator/SKILL.md](skills/ai-ota-daily-curator/SKILL.md) 为准。

## 1. 四大指定信息渠道

1. **各大平台官方账号与 Release Notes（S 级 · 第一必查源）**
   - AI 与设计工具：OpenAI、Google Gemini、Anthropic、Figma、Cursor、可灵 AI、豆包、通义千问、腾讯元宝、DeepSeek、Kimi；
   - 国内外 OTA：飞猪（及飞猪发言人）、同程旅行、去哪儿网、美团、滴滴、Booking、Expedia、Skyscanner、Agoda、Traveloka、Klook。
2. **高关注度微信公众号白名单（A 级）**
   - AI 与科技顶流号：`机器之心`、`量子位`、`数字生命卡兹克`、`归藏的AI工具箱`、`Founder Park`、`十字路口Crossing`、`晚点LatePost`；
   - 航旅与产品头部号：`环球旅讯`、`闻旅`、`品橙旅游`、`36氪` / `虎嗅APP`（仅限头部产品首发）；
   - 大厂设计团队号：`阿里云设计中心`、`淘宝设计`、`腾讯ISUX`、`腾讯CDC`。
3. **小红书（S/A 级）**
   - 仅收录各大官方蓝 V 新功能演示、高热度 AI 新功能实测与附清晰真机截图的 OTA 灰度改版线索；严格剔除黄牛与优惠券软广。
4. **海外旅游科技权威媒体（A 级）**
   - `PhocusWire`、`Skift`、`Travolution`（仅取 OTA 产品功能与 AI 报道）。

## 2. 硬性排除与分类标准

- **仅分两大类**：`✦ AI 内容`（`module: "ai"`，占比约 60%~70%）与 `🎯 OTA 竞品动态`（`module: "feature"`，占比约 30%~40%）。
- **明确不收**：航空公司自有动态、燃油附加费、宏观客流大盘通稿、财报股价与非白名单低质营销号。
- **合规与截图边界**：遇登录墙或验证码立即跳过，严禁绕过；仅使用线上 H5 / Web 实时页面截图或真实界面截图。
- **来源核实（硬性）**：每条都要打开原文，核对发布日期、功能名、数字和适用范围；来源不能是首页、标签页或下载页；首次发布早于时间窗口的不收；核实不了的写进 `watch`，不进正文。

## 3. 每日发布流程

1. 拉取最新代码：`git pull --rebase`。
2. 确定时间窗口：上一期日期至今天（周一覆盖周六、周日），按 SKILL 第四节采集、核实并写入 `data/reports/<今天>.json`。当天没有符合标准的内容时，`items` 和 `featured` 留空，`note` 如实写“今日无新动态”。
3. 运行 `npm test` 和 `node scripts/build.cjs`，两者都通过才继续。需要生成飞书卡片时运行 `node scripts/build.cjs --feishu <今天>`（读取本地 `config.json`，见 `config.example.json`）。
4. 提交并推送：只提交 `data/reports/<今天>.json`、`site/data.js`、`site/index.html` 和新增截图，`git commit -m "report: <今天>"` 后 `git push origin main`。推送冲突时先 `git pull --rebase` 再推，不要强推。
5. 推送后 GitHub Actions（`.github/workflows/deploy-pages.yml`）会重新测试、构建并部署 `site/`。用 `gh run watch` 或 Actions 页面确认运行成功，再打开站点确认首页日期已是今天。
6. 推送渠道、接收人和推送记录属于执行环境的私有配置，放在 `config.json` 与本地 `out/`（均已在 `.gitignore` 中），不要写进本仓库。
