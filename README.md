# 📝 长纸条 - 周记时间轴笔记应用

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)

一个优雅的时间轴笔记应用，以周为单位记录生活点滴。

[快速开始](#-快速开始) • [技术栈](#-技术栈) • [功能特性](#-功能特性)

</div>

---

## ✨ 功能特性

- 🎨 **可视化时间轴** - 蜿蜒曲线设计，每周不同颜色区分
- 📌 **点击添加笔记** - 在时间轴任意位置点击即可创建笔记
- 🖱️ **节点拖拽** - 拖动节点调整笔记位置
- 📝 **富文本编辑** - 支持格式化文本、图片上传、标签管理
- 🎯 **便捷导航** - 本周按钮、上一周/下一周切换、年份切换
- 💾 **数据持久化** - MySQL存储，刷新不丢失

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- MySQL >= 5.7

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/Ace-teng/Long_paper.git
cd Long_paper

# 2. 安装依赖
cd backend && npm install
cd ../frontend && npm install

# 3. 配置数据库
# 创建数据库并执行 创建表.sql

# 4. 配置环境变量
# backend/.env - 配置数据库连接
# frontend/.env.development - 配置API地址

# 5. 启动项目
# Windows: 双击 启动项目.bat
# 或手动启动:
cd backend && npm run dev
cd frontend && npm run dev
```

访问：http://localhost:3000

---

## 🛠️ 技术栈

**前端：** React 18 + TypeScript + Vite  
**后端：** Node.js + Express + TypeScript  
**数据库：** MySQL

---

## 📮 联系方式

- 提交 [Issue](https://github.com/Ace-teng/Long_paper/issues)
- 邮箱：2493988204@qq.com

---

<div align="center">

**如果这个项目对你有帮助，请给一个 ⭐ Star！**

Made with ❤️ by [Ace-teng](https://github.com/Ace-teng)

</div>
