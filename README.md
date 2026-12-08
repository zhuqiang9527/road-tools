# 道路土木工具箱

面向道路/土木工程的在线小工具集合，纯前端计算，数据不上传。

- 技术栈：React 18 + TypeScript + Vite + Tailwind CSS
- 路由：HashRouter（静态托管无需重写规则）
- 部署：见 [DEPLOY.md](./DEPLOY.md)

## 已实现

**道路标准横断面设计**（`/#/cross-section`）

- 公路与城市道路两套规范参数（等级 / 设计速度联动默认值）
- 三成果同步联动：
  - 彩色标准横断面图（悬停高亮、半幅切换）
  - 路面结构组合详图（沥青 / 水泥混凝土，层厚可调）
  - 工程量表（每延米 + 按道路长度折算总量）
- 导出：DXF（示意级，分层分色 + 尺寸标注 + 名称）、SVG 图片、Excel 工程量表

## 开发中

- 交通量计算（`/#/traffic-volume`）
- 路面结构计算（`/#/pavement`）
- 交叉口设计分析（`/#/intersection`）

## 本地运行

```bash
npm install
npm run dev
npm run build
npm run preview
```

## 目录结构

```
src/
├── pages/                 # 页面（首页 + 4 个工具）
├── components/            # 布局与占位组件
└── lib/
    ├── standards/         # 规范参数（公路 JTG / 城市道路 CJJ）
    ├── crossSection/      # 几何、路面结构、工程量、渲染、导出
    └── dxf/               # 轻量 DXF R12 写入器（无第三方依赖）
```

## 规范依据

- 《公路工程技术标准》JTG B01-2014
- 《公路路线设计规范》JTG D20-2017
- 《公路沥青路面设计规范》JTG D50-2017
- 《城市道路工程设计规范》CJJ 37-2012（2016 年版）
- 《城市道路路线设计规范》CJJ 193-2012
- 《城镇道路路面设计规范》CJJ 169-2012

> 内置参数为规范一般值与常用组合，正式设计须按现行规范复核。

## DXF 说明

导出为 DXF R12（AC1009），中文以 AutoCAD 的 `\U+XXXX` 转义写入，AutoCAD / 中望 / 浩辰可正常显示中文。单位为米。
