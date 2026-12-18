[![Stars](https://img.shields.io/github/stars/RengarJS/rengar-admin.svg?style=social&label=Star)](https://github.com/RengarJS/rengar-admin/stargazers)
[![Forks](https://img.shields.io/github/forks/RengarJS/rengar-admin.svg?style=social&label=Fork)](https://github.com/RengarJS/rengar-admin/network/members)
[![License](https://img.shields.io/github/license/RengarJS/rengar-admin.svg?color=green)](https://github.com/RengarJS/rengar-admin/blob/main/LICENSE.txt)

[项目文档](https://www.rengar.site/doc)

[在线预览](https://www.rengar.site)

[element-plus版本](https://github.com/RengarJS/rengar-admin-element)

[shadcn-vue版本](https://github.com/RengarJS/rengar-admin-shadcn)

> [!NOTE]
> 如果您觉得 `Rengar-admin` 对您有所帮助，或者您喜欢我们的项目，请在 GitHub 上给我们一个 ⭐️。您的支持是我们持续改进和增加新功能的动力！感谢您的支持！

## 简介

`rengar-admin`是一个基于`vue3.5`+`vite`+`naive-ui`+`typescript`的后台管理系统模板。开箱即用，完全免费。

## 特性

- 完全免费：完全开源免费，遵循 MIT 开源协议，你可以自由使用、修改和分发
- 维护积极：bug修复速度快，积极维护，不烂尾，有问题随时交流
- 生产环境验证： 真实的后端部署（非mock接口），提供开源的后端，经过生产环境验证，确保稳定性和性能
- 优雅的设计： 基于 Naive UI 精心打造，界面简洁美观，完美适配暗黑模式，代码简单易懂，无过度封装
- 先进技术栈： 采用 Vue 3.5 + Vite 7 + TypeScript + Naive UI + Pinia + UnoCSS 等前沿技术
- 智能路由： 创新的文件系统路由，根据目录结构自动生成路由配置，适配vue-router类型化路由
- 页面缓存增强： 特殊的路由缓存方案，自动注入组件名称，轻松实现多级路由的 KeepAlive 功能
- 类型安全： TypeScript 类型覆盖率 100%，配合 VS Code 享受智能提示，让代码更加健壮可靠
- 响应式布局： 响应式布局，支持 PC、平板、手机等设备，适配多种屏幕尺寸

## 为什么选择rengar-admin

目前市面上的很多后台模版存在臃肿、过渡封装问题，实际开发中可能并不需要那么多的功能，去改源码是一件很痛苦的事情。于是，决定自己实现一个轻量的后台模版，于是rengar-admin就诞生了。

rengar-admin的初心是只提供后台模板的基本功能，如：登录、权限、菜单、路由、布局、标签页、面包屑、主题切换、移动端适配等。任何跟业务相关的功能需自行开发，而且也不会引入非必要的 npm 包。

rengar一词来源于 lol 的英雄雷恩加尔的英文名称，以前很喜欢玩这个英雄。

## 项目截图

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/34bfb161-9817-468e-aa5f-cc9a208a736f" />

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/ae70519a-0719-4681-90ba-aff397a6770e" />

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/07f999a3-f2d2-4695-842d-9a99da17e20f" />

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/56e9ba1d-7439-4450-84a1-805e3bb3d613" />

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/f8c3084f-8cbb-48c8-86ba-add752a8760c" />

## Docker 部署与发版

部署脚本、Dockerfile 和 Nginx 配置位于 `deploy/` 目录。

首次使用时，在 `env/.env.production` 中填写 `DEPLOY_SSH_HOST`、`DEPLOY_SSH_USER`、`DEPLOY_SSH_PORT` 和 `DEPLOY_SSH_PASSWORD`。生产配置被 Git 忽略，也不会被打入镜像。需要本机安装 Node.js、pnpm、Docker、SSH 和 GitHub CLI（`gh`），并通过 `gh auth login` 登录有仓库发布权限的账号；服务器需安装 Docker。

首次配置 GitHub CLI（macOS 使用 Homebrew）：

```bash
brew install gh
gh auth login
```

在项目根目录运行：

```bash
pnpm run publish
```

选择补丁、次版本或主版本后，脚本会根据上一个版本标签以来的 Git 提交生成更新日志。预览时选择 `e` 可用 `vim` 编辑，选择 `y` 确认，选择 `n` 取消。确认后，脚本在本机构建前端和 `linux/amd64` 镜像，传到服务器并部署到主机 `8080` 端口；部署成功后提交版本文件、创建并推送 `vX.Y.Z` 标签，并使用确认过的日志创建 GitHub Release。发布前要求工作区干净，且标签不存在；只推送标签，不自动推送分支。部署失败时尝试恢复旧容器和本地版本；若部署成功但 Git 或 Release 发布失败，日志文件会保留在提示的临时路径，需按提示手动处理。

Nginx 提供静态文件和前端路由刷新支持。前端 API 地址仍由现有 `env/.env.production` 指定，未配置 API 反向代理。
