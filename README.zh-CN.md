![Voxora · Voice in motion](docs/cover.png)

<p align="center">
  <a href="https://garfield-wuu.github.io/Voxora/"><b>在线体验</b></a> ·
  <a href="https://github.com/Garfield-Wuu/Voxora/releases/download/v0.1.0/playground.html">下载离线演示</a> ·
  <a href="README.md">English</a>
</p>

# Voxora

**让说话的节奏变成看得见的文字。** 声音响起，字符或点阵随音量起伏。每当识别出新的字，粒子就从峰顶飞出，落在对应的笔画上。

Voxora 是一个没有运行时依赖的 Web Component。你可以把它放进语音助手、听写工具或聊天界面，接入已有的语音识别服务。只有文字时，组件也能跟随输入节奏生成动画。

![同一句话的字符和点阵两种渲染效果](docs/preview.gif)

## 快速开始

下载 [voxora.js](https://github.com/Garfield-Wuu/Voxora/releases/download/v0.1.0/voxora.js)，放在 HTML 文件旁边，通过本地 HTTP 服务打开页面。

```html
<script type="module" src="./voxora.js"></script>
<voxora-caption variant="dots" transcript="晚风吹过屋顶，城市的灯一盏一盏亮起来。"></voxora-caption>
```

使用打包工具的项目可以直接从 GitHub Release 安装。

```sh
npm install https://github.com/Garfield-Wuu/Voxora/releases/download/v0.1.0/garfield-wuu-voxora-0.1.0.tgz
```

```ts
import '@garfield-wuu/voxora'

const caption = document.createElement('voxora-caption')
caption.variant = 'ascii'
document.body.append(caption)

// 在每次收到中间结果或最终结果时传入完整文本
function onTranscript(text: string) {
  caption.transcript = text
}

// 可选。收到单声道 PCM 采样时调用
function onAudio(samples: Float32Array) {
  caption.pushAudio(samples)
}
```

模块导入时会自动注册组件。使用服务端渲染框架时，请在客户端挂载后导入。

## 让真实语音驱动动画

下面这段动图用合成的普通话语音测试本地流式识别。说话还没结束，前几个字已经落在了屏幕上。

![中文语音生成动态字幕](docs/speech.gif)

如果识别器把“打开客厅的灯”修正成“打开客厅的空调”，直接更新整句即可。组件会保留相同的前缀，重新生成变化部分。如果上游只返回新增片段，请先在应用侧拼接。

组件本身不会请求麦克风权限、保存录音或发起网络请求。在线和离线演示都支持纯文字输入。如需用麦克风或音频文件体验中英文识别，请在仓库根目录执行以下命令。首次启动会从 GitHub 下载约 134 MB 模型，之后在本机识别。

```sh
npm ci
npm run build
cd examples/local
npm ci
npm start
```

打开 http://127.0.0.1:4181/ ，选择 **Use mic** 或 **Audio file**。[本地识别示例说明](examples/local/)

## 组件接口

| 输入 | 默认值 | 用途 |
| --- | --- | --- |
| `transcript` | 空 | 当前完整文本，画面滚动显示最近两行 |
| `variant` | `dots` | `dots` 点阵或 `ascii` 字符 |
| `density` HTML 属性 | `1` | 飞行粒子密度，范围 0 到 3 |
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

建议使用深色背景。组件为屏幕阅读器提供全文，遵循系统的减少动态效果设置，离开视口时暂停渲染。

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

[参与贡献](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [MIT 许可证](LICENSE)
