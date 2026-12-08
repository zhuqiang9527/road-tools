# 部署上线指南（国内）

本项目是**纯静态站点**，构建后只有 `dist/` 里的 HTML/CSS/JS，不需要后端服务器。下面给出三条国内上线路线，按成本从低到高排列。

> 面向国内用户、绑定自定义域名 → **必须完成 ICP 备案**（免费，约 1–3 周）。备案期间可先用临时平台自测。

---

## 0. 本地构建

```bash
npm install
npm run build     # 产物输出到 dist/
npm run preview    # 本地预览生产构建
```

`vite.config.ts` 中 `base: './'` 使用相对路径，`src/App.tsx` 使用 `HashRouter`（地址形如 `/#/cross-section`），因此**部署到任意子目录/对象存储都无需配置路由重写**。

---

## 当前已上线：Cloudflare Pages

正式地址：**https://road-tools.pages.dev**

项目名 `road-tools`，构建产物直接上传（不走 Cloudflare 的构建服务）。更新站点：

```bash
npm run build
npx wrangler@latest pages deploy dist --project-name road-tools --branch main
```

- `public/_headers` 控制缓存：`/assets/*` 一年 immutable，其余带安全响应头。
- 首次在该机器部署需先 `npx wrangler@latest login`。
- 如需绑定自有域名，在 Cloudflare Dashboard → Pages → road-tools → Custom domains 添加。
- 注意：Cloudflare 免费节点在境外，**国内访问偏慢**；要服务国内用户仍需下方备案方案。

### 自动部署（GitHub Actions）

工作流在 [.github/workflows/deploy.yml](./.github/workflows/deploy.yml)：推送到 `main` 自动构建并发布。

一次性配置，四步：

1. **建仓库**：GitHub 新建空仓库（不要勾选 README / .gitignore），然后在本地关联并推送：

   ```powershell
   cd "E:\049个人网站"
   git remote add origin https://github.com/你的用户名/仓库名.git
   git push -u origin main
   ```

2. **建 API Token**：Cloudflare Dashboard → 右上头像 → My Profile → API Tokens → Create Token →
   使用模板 **Edit Cloudflare Workers**（含 Pages 编辑权限），Account Resources 选你的账号，
   Zone Resources 可设为 All zones。创建后**复制一次**保存好。

3. **配 GitHub Secrets**：仓库 → Settings → Secrets and variables → Actions → New repository secret，添加两条：

   | Name | Value |
   |---|---|
   | `CLOUDFLARE_API_TOKEN` | 上一步复制的 token |
   | `CLOUDFLARE_ACCOUNT_ID` | `22ff2fd39c5530267520b8ef4f8e9d23` |

4. 推送后到仓库的 **Actions** 页看运行结果，成功后 https://road-tools.pages.dev 即为最新版本。

> 密钥只保存在 GitHub Secrets 里，不会进入代码库。Token 泄露时到 Cloudflare 立即 Roll/Delete 即可。

---

## 1. 域名与备案

1. 在阿里云/腾讯云购买域名（.com 约 ¥60/年，.cn 约 ¥35/年）。
2. 购买一个**国内**的托管资源（OSS/COS/轻量服务器），在对应云厂商的「ICP 备案」控制台提交：
   - 主体信息（个人身份证）、域名、服务器资源、网站名称与内容（选择「科技/工程技术」类）。
   - 管局审核约 7–20 个工作日。
3. 备案通过后，在云厂商完成**域名解析**到托管资源，并申请 **SSL 证书**（免费 DV 证书）开启 HTTPS。

---

## 2. 方案 A：阿里云 OSS 静态网站托管（推荐，成本最低）

1. 创建 Bucket，读写权限设为「公共读」，区域选离用户近的（如华东1）。
2. Bucket 设置 → 静态页面：默认首页 `index.html`，默认 404 页 `index.html`。
3. 将 `dist/` 内**所有文件**上传到 Bucket 根目录。
4. 绑定自定义域名 + 上传 SSL 证书；OSS 绑定自定义域名需域名已备案。
5. 建议前面加一层 **CDN**，回源到 OSS，加速并缓存静态资源。

**上传命令（ossutil）：**

```bash
ossutil cp -r dist/ oss://你的bucket/ --update
```

成本：存储 + 流量，个人站通常每月几元。

---

## 3. 方案 B：腾讯云 COS 静态网站

与 OSS 基本一致：

1. 创建存储桶（公有读），开启「静态网站」并设置索引文档 `index.html`。
2. 上传 `dist/` 内容到根目录。
3. 绑定已备案自定义域名 + CDN 加速。

```bash
coscmd upload -r dist/ /
```

---

## 4. 方案 C：轻量应用服务器 + Nginx（可扩展后端）

适合以后要加账号、保存方案等后端能力时。

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/road-tools;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|svg|woff2?)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

- 用 `certbot` 或云厂商证书配置 HTTPS。
- 上传：`scp -r dist/* user@server:/var/www/road-tools/`

---

## 5. 自动化部署（可选，GitHub Actions）

把仓库推到 GitHub，在 Settings → Secrets 配置 OSS 的 `ACCESS_KEY_ID`、`ACCESS_KEY_SECRET`、`BUCKET`、`ENDPOINT`，然后添加 `.github/workflows/deploy.yml`：

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  build-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci && npm run build
      - uses: manyuanrong/setup-ossutil@v3
        with:
          endpoint: ${{ secrets.ENDPOINT }}
          access-key-id: ${{ secrets.ACCESS_KEY_ID }}
          access-key-secret: ${{ secrets.ACCESS_KEY_SECRET }}
      - run: ossutil cp -r dist/ oss://${{ secrets.BUCKET }}/ --update
```

---

## 6. 备案期间临时自测

可先部署到 Vercel / Cloudflare Pages / Netlify 免费平台验证效果（**国内访问较慢，仅用于自测**，不要绑定正式域名对外宣传，避免与备案冲突）。

---

## 7. 上线检查清单

- [ ] `npm run build` 无报错
- [ ] 手机端浏览正常（导航、图形自适应）
- [ ] 横断面 / 路面结构 / 工程量三个页签切换正常
- [ ] 导出 DXF 可在 CAD 中打开（图层、颜色、尺寸、文字）
- [ ] 导出 Excel 可打开且数值正确
- [ ] HTTPS 生效、域名可访问、备案号展示在页脚
