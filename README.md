# Pixel ToDo

Windows 桌面悬浮备忘小工具：像素小猫 + 长文本备忘、自动归档、按时间导出已完成。

## 用户：安装包

安装包路径：

`src-tauri/target/release/bundle/nsis/Pixel ToDo_0.1.0_x64-setup.exe`

也可直接运行：

`src-tauri/target/release/pixel-todo.exe`

重新打包（需已安装 Rust + VS C++ Build Tools）：

```bash
# 建议在「x64 Native Tools」或先执行 vcvars64.bat 后再打包
npm run tauri:build
```

## 开发

### 环境

- Node.js 18+
- Rust（`rustup default stable`）
- Windows 上需安装 [Visual Studio C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)（MSVC）
- WebView2（Win10/11 通常已带）

### 命令

```bash
npm install
npm run tauri:dev    # 桌面调试
npm run dev          # 仅浏览器预览前端
npm run tauri:build  # 打 NSIS 安装包
```

## 功能摘要

- 小猫模式 / 备忘面板切换；空闲 60s 收起
- 长文本备忘（最多 5000 字），列表 3 行截断可展开
- 已完成满 2 天：每天零点自动归档（启动时补跑）
- 按时间范围导出已完成（含归档）为 Markdown
- 系统托盘：打开面板 / 收起 / 开机自启 / 退出
- 数据目录：`%APPDATA%/com.pixeltodo.app/pixel-todo/`（或 AppData 下对应 identifier）
