# PETS LOVE · 定制宠物用品电商体验

针对需求 `req_01y6iv` 搭建的前端体验，覆盖会员加入、商品选购、定制效果展示、支付模拟与订单追踪等环节，呈现高端“一客一单”定制流程。

## 功能亮点

- **会员加入**：多档会员卡片、顾问信息与报名表单，提交后即时反馈。
- **商品选购**：支持分类切换与关键词搜索，展示多品类定制商品以及材质/工期信息。
- **定制效果展示**：动态切换配色、材质、纹理与 moodboard，实时生成可视化预览。
- **支付与交付**：生成 Bespoke Brief，选择微信/支付宝/电汇等支付方式与白手套交付选项。
- **订单追踪**：订单列表、阶段时间线与物流信息可视化，便于追踪生产节点。
- **体验背书**：精选客户评价与 CTA，强化品牌信任与转化。

## 快速开始

```bash
npm install    # 安装依赖
npm run dev    # 启动本地开发环境（默认 http://localhost:5173）
npm run build  # 生产构建
```

> 如需部署，可提前运行 `npm run build` 生成 `dist/` 后交由任意静态托管服务。

## 部署到 Vercel

1. **准备环境**：确认 Node.js ≥ 20.19（Vite 7 的最低要求），安装 Vercel CLI `npm i -g vercel` 并登录 `vercel login`。
2. **配置环境变量**：根据 `.vercel/.env.production.local` 中的模板更新联系方式（或运行 `vercel env pull .vercel/.env.production.local` 与线上同步）。
3. **连接并部署**：
   ```bash
   vercel link              # 第一次部署时绑定项目
   vercel --prod            # 读取 vercel.json，运行 npm run build 并上传 dist
   ```
4. `vercel.json` 已声明 `buildCommand`/`outputDirectory`，无额外 API 路由需求即可作为静态站点发布。
