# 每日执行手册（AI 内容与 OTA 竞品动态）

核心定位：**每日筛选最具代表性的内容推送（上限 10 条，不够不硬凑）。优先追踪高热度一手 AI 新功能，并统一收集国内外核心 OTA 平台的新产品功能动向。不收航空公司动态，不用滞后商店宣传图。**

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
