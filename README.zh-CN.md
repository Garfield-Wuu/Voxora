<p align="center">
  <a href="https://garfield-wuu.github.io/Voxora/">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/brand/poster.png">
      <img width="100%" src="https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/brand/hero.gif" alt="Voxora · 橙色点阵和蓝色字符从波峰跃起，汇成字幕。点击进入在线演示。">
    </picture>
  </a>
</p>

<h3 align="center">让每一句字幕从声波里浮现。</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/voxora"><img alt="npm version" src="https://img.shields.io/npm/v/voxora?label=npm&amp;color=ff805a&amp;logo=npm&amp;logoColor=ff805a&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="https://github.com/Garfield-Wuu/Voxora/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/Garfield-Wuu/Voxora/ci.yml?branch=main&amp;label=CI&amp;color=71dfbb&amp;logo=githubactions&amp;logoColor=71dfbb&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="#react"><img alt="React 18 and 19" src="https://img.shields.io/badge/React-18%20%2F%2019-80dcff?logo=react&amp;logoColor=80dcff&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="#vue"><img alt="Vue 3.5+" src="https://img.shields.io/badge/Vue-3.5%2B-72dfab?logo=vuedotjs&amp;logoColor=72dfab&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="https://github.com/Garfield-Wuu/Voxora/blob/main/src/index.ts"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-1c1b26?logo=typescript&amp;logoColor=78baff&amp;style=flat&amp;labelColor=1c1b26" /></a>
  <a href="https://github.com/Garfield-Wuu/Voxora/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/License-MIT-e5c2ff?logo=opensourceinitiative&amp;logoColor=e5c2ff&amp;style=flat&amp;labelColor=1c1b26" /></a>
</p>

<p align="center">
  <a href="https://garfield-wuu.github.io/Voxora/"><strong>在线体验 ↗</strong></a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#主题与动效">主题</a> ·
  <a href="#组件接口">API</a> ·
  <a href="https://garfield-wuu.github.io/Voxora/llms.txt">Agent</a> ·
  <a href="https://github.com/Garfield-Wuu/Voxora/blob/main/README.md">English</a>
</p>

把语音助手、聊天消息或输入框里的文字交给 **Voxora**，看点阵或 ASCII 字符从波峰跃起，聚成字幕。把“明天六点见”改成“明天七点见”，只有后半句会重新聚拢。接入音频，波峰还会跟着说话的节奏起伏。

基于原生 Web Component，运行时零依赖。[v0.2.1](https://github.com/Garfield-Wuu/Voxora/releases/tag/v0.2.1) 核心脚本经 gzip 压缩后为 **5.1 KiB**。

## 快速开始

### 复制给你的编程 Agent

```text
请按 https://garfield-wuu.github.io/Voxora/llms.txt 为当前项目接入 Voxora 粒子字幕，自动匹配框架和包管理器，优先绑定现有文本流，没有就用输入框演示，运行验证后告诉我在哪里预览。
```

想把调好的效果带进项目？打开[动效与配色](https://garfield-wuu.github.io/Voxora/#settings)，调整预览，选择 **Agent 中文** → **Copy prompt**。提示词只包含配置，不会带上你输入的字幕。

### 手动接入

```sh
npm install voxora
```

选择 [React](#react)、[Vue](#vue)，或将下面的代码粘贴到打包项目的浏览器入口。启动应用，输入文字即可看到效果。

```js
import 'voxora'

const input = document.createElement('input')
input.placeholder = '试着输入一句话'
const caption = document.createElement('voxora-caption')
caption.theme = 'frost'
input.oninput = () => { caption.transcript = input.value }
document.body.append(input, caption)
```

<details>
<summary><strong>纯 HTML 与离线预览</strong></summary>

如果已有语音识别或聊天消息流，每次把**当前完整句子**传给 `transcript`。纯 HTML 项目可跳过安装，下载 [voxora.js](https://github.com/Garfield-Wuu/Voxora/releases/latest/download/voxora.js) 放在页面旁，通过 HTTP 打开下面的 HTML。

```html
<script type="module" src="./voxora.js"></script>
<voxora-caption theme="frost" transcript="Hello, Voxora."></voxora-caption>
```

**离线体验** · [下载单文件演示](https://github.com/Garfield-Wuu/Voxora/releases/latest/download/playground.html)，双击即可在浏览器中打开。

</details>

## React

```tsx
import { useRef } from 'react'
import { VoxoraCaption } from 'voxora/react'
import type { VoxoraCaption as CaptionElement } from 'voxora'

export function Caption({ text }: { text: string }) {
  const view = useRef<CaptionElement>(null)
  return (
    <VoxoraCaption ref={view} transcript={text}
      theme="frost" variant="dots" density={1.2} flight={0.42} />
  )
}
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VoxoraCaption, type VoxoraHandle } from 'voxora/vue'

const text = ref('Let your voice find its own color.')
const view = ref<VoxoraHandle | null>(null)
</script>

<template>
  <VoxoraCaption ref="view" :transcript="text"
    theme="jade" variant="ascii" :spread="1.15" />
</template>
```

React 18–19 和 Vue 3.5 均为可选依赖，按需导入对应入口。两个封装支持服务端渲染，浏览器挂载后开始动画。React 通过 `view.current?.pushAudio(samples)` 传入音频，Vue 使用 `view.value?.pushAudio(samples)`。受控模式下调用 `reset()` 时也请清空父组件的文本。

## 主题与动效

![Mono, Frost, Ember, Jade, Paper and a custom color palette](https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/themes.png)

在线演示默认用 **Duo** 并排展示冷蓝字符和暖橙点阵。在导出菜单里选 **ASCII** 或 **Dots**，即可单独调整对应的配色并复制代码。

内置 `mono`（默认）、`frost`、`ember`、`jade`、`paper` 五套主题。通过组件上的 CSS 变量可单独覆盖颜色。打开[在线演示](https://garfield-wuu.github.io/Voxora/)的 **Motion & colors** 调节参数并复制 HTML、React 或 Vue 代码。代码使用示例文本，不会复制你输入的转写内容。

```css
voxora-caption {
  --voxora-background: #21162c;
  --voxora-wave: #bc87ed;
  --voxora-particle: #ffcae5;
  --voxora-text: #fbeaff;
  --voxora-muted: #cbb3ce;
  --voxora-radius: 20px;
}
```

以下数值支持 HTML 属性和框架 props。超出范围时取最近的边界值。飞行时长对新发射的粒子生效，速度只影响视觉时间。

| 参数 | 范围 | 默认值 | 用途 |
| --- | --- | --- | --- |
| `density` | 0–3 | 1 | 飞行粒子数量 |
| `speed` | 0.25–2 | 1 | 动画速度 |
| `amplitude` | 0–1.5 | 1 | 山峰高度 |
| `spread` | 0.5–1.6 | 1 | 山峰宽度 |
| `flight` | 0.15–1 | 0.47 | 粒子飞行基准时长（秒） |
| `glow` | 0–2 | 1 | 粒子与山峰辉光 |
| `sensitivity` | 0.25–4 | 1 | PCM 输入增益，文字模式下无效 |

## 让真实语音驱动动画

下面这段动图用合成的普通话语音测试本地流式识别。说话还没结束，前几个字已经落在了屏幕上。

![中文语音生成动态字幕](https://raw.githubusercontent.com/Garfield-Wuu/Voxora/main/docs/speech.gif)

如果识别器把“打开客厅的灯”修正成“打开客厅的空调”，直接更新整句即可。组件会保留相同的前缀，重新生成变化部分。如果上游只返回新增片段，请先在应用侧拼接。

组件本身不会请求麦克风权限、保存录音或发起网络请求。在线和离线演示都支持纯文字输入。如需用麦克风或音频文件体验中英文识别，请在仓库根目录执行以下命令。首次启动会从 GitHub 下载约 134 MB 模型，之后在本机识别。

```sh
npm ci
npm run build
cd examples/local
npm ci
npm start
```

打开 http://127.0.0.1:4181/ ，选择 **Use mic** 或 **Audio file**。[本地识别示例说明](https://github.com/Garfield-Wuu/Voxora/tree/main/examples/local)

## 组件接口

| 输入 | 默认值 | 用途 |
| --- | --- | --- |
| `transcript` | 空 | 当前完整文本，画面滚动显示最近两行 |
| `variant` | `dots` | `dots` 点阵或 `ascii` 字符 |
| `placeholder` HTML 属性 | `Listening…` | 等待输入时的占位文字 |
| `paused` | 关闭 | 布尔属性，移除后继续播放 |
| `pushAudio(samples)` | 可选 | 传入 −1 到 1 的单声道 Float32Array 采样 |
| `reset()` | — | 清空文字并恢复文字驱动模式 |

```css
voxora-caption {
  max-width: 600px;
  --voxora-background: #171719;
  --voxora-radius: 20px;
}
```

组件为屏幕阅读器提供全文，遵循系统的减少动态效果设置，离开视口时暂停渲染。

## 开发

使用 Node.js 22.12+，浏览器需支持 Canvas 2D、Custom Elements 和 Intl.Segmenter。

```sh
git clone https://github.com/Garfield-Wuu/Voxora.git
cd Voxora
npm ci
npx playwright install chromium
npm test
npm run demo
```

打开 http://127.0.0.1:4180/ 体验文字版。长对话建议按句分段，在回合间调用 `reset()`。当前主要面向从左至右的短字幕，暂未支持复杂连写和从右至左排版。自动化浏览器测试使用 Chromium。

[参与贡献](https://github.com/Garfield-Wuu/Voxora/blob/main/CONTRIBUTING.md) · [更新记录](https://github.com/Garfield-Wuu/Voxora/blob/main/CHANGELOG.md) · [MIT 许可证](https://github.com/Garfield-Wuu/Voxora/blob/main/LICENSE)
