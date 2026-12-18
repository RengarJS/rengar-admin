# 项目维护指南

## 项目概况

- 本项目是 Vue 3、TypeScript、Vite、Naive UI、Pinia 和 UnoCSS 构建的后台管理模板。保持模板通用、轻量，避免引入不必要的业务逻辑和依赖。
- 使用 pnpm 管理依赖，`packages/*` 是 workspace 本地包；修改依赖时同步维护 `pnpm-lock.yaml`。
- `src/views` 为页面，`src/components` 为公共组件，`src/layouts` 为布局，`src/router` 为路由和守卫，`src/stores` 为状态，`src/api` 为接口，`src/hooks` 和 `src/utils` 为共享逻辑。
- `build/` 存放 Vite 插件及代理配置，`env/` 存放环境配置，`deploy/` 存放部署脚本、Dockerfile 和 Nginx 配置。

## 开发约定

- 延续相关文件现有的 Vue、TypeScript 和组件组织方式；样式、主题、暗色模式和移动端表现应与现有界面一致。
- 页面路由由 `src/views` 的文件结构生成，`components` 目录被排除；涉及路由、布局、菜单或缓存的修改，应同时检查 `build/plugins/router.ts`、`src/router/` 与相关页面的现有实现。`typings/app/typed-router.d.ts` 由路由插件生成，不要把手工修改当作路由配置来源。
- Vue 单文件组件按 `template`、`script`、`style` 排列，模板中的组件使用 PascalCase。遵循项目的 ESLint、Prettier 和 EditorConfig 配置：两空格缩进、单引号、不加分号。
- 优先复用现有组件、工具和 workspace 包；修改公共逻辑时考虑其调用方，不要顺手改动无关功能。
- 不要提交 `node_modules`、`dist`、缓存或本地环境文件。`env/.env.production` 等环境文件被忽略，可能包含凭据；不要输出、提交或复制其中的敏感值。

## 自动导入

- 自动导入配置见 `build/plugins/auto-import.ts`，具体可用名称以生成的 `typings/app/auto-imports.d.ts` 和当前配置为准。Vue 常用 API（如 `ref`、`reactive`、`computed`、`watch`、生命周期钩子）、Pinia API（如 `defineStore`、`storeToRefs`）、Vue Router API（如 `useRouter`、`useRoute`、`definePage`）无需手动导入。
- Naive UI 的 `useDialog`、`useMessage`、`useNotification`、`useLoadingBar` 已自动导入；其他 Naive UI 函数和类型按需显式导入，不要假设整个库都自动导入。
- 模板中使用的 Naive UI 组件、`src/components/` 下可被组件插件识别的组件，以及符合 `IconsResolver` 命名规则的图标组件会自动解析；可参考生成的 `typings/app/components.d.ts`。`RouterView`、`RouterLink` 由路由插件提供。脚本中直接引用组件、类型或其他第三方库时，先确认对应自动导入支持，否则显式导入。
- 项目的 API、store、hooks 和工具函数没有统一配置为自动导入，需要按实际模块导入。不要手工修改自动生成的声明文件，也不要为了消除已有显式导入而批量改动无关代码。

## 受保护的文件

除非用户明确要求修改对应内容或明确要求执行相关发布操作，否则不要修改、删除或覆盖以下文件；普通页面、接口和功能开发不构成修改这些文件的理由：

- `env/.env.production`、`env/.env.development`、`env/.env.test` 及其他被忽略的本地环境文件或凭据文件。
- `deploy/` 下的部署脚本、Dockerfile、Docker 忽略规则和 Nginx 配置，以及 `.github/workflows/` 下的工作流。
- `build/` 下的构建插件和代理配置；仅在用户明确要求修改相关构建、插件或代理行为时调整。
- `.github/release-notes/` 下已发布版本的更新日志，以及 `package.json` 中的版本号；由用户明确要求的发布流程生成新日志和更新版本除外。
- `AGENTS.md` 和 `.agents/skills/` 下的技能文件；用户明确要求维护项目指南或技能时除外。

`typings/app/typed-router.d.ts`、自动导入声明和 `packages/*/lib/` 等生成文件不应手工编辑；相关源码或路由修改确需更新时，使用项目对应工具生成并检查差异。依赖变更需要维护 `package.json` 与 `pnpm-lock.yaml`，但不要借机升级无关依赖。始终保留用户已有的未提交修改，不覆盖或回退。

## 样式、颜色与图标

- 页面布局和常规样式优先使用 UnoCSS 类，先检查 `uno.config.ts` 和 `packages/unocss/index.ts` 中已有的预设与快捷类；复杂选择器、动画或 UnoCSS 不便表达的样式可以使用局部 CSS。
- 常用自定义快捷类：`flex-center` 同时居中，`flex-center-x` 为 `flex items-center`，`flex-center-y` 为 `flex justify-center`，`flex-y` 为纵向 flex；`absolute-center-x`、`absolute-center-y`、`absolute-center` 用于绝对定位居中，`absolute-full` 用于绝对定位铺满，`hidden-scrollbar` 隐藏滚动条。使用时按其实际定义选择，不要根据类名推断方向。
- 自定义 `h-<数字>dvh`、`w-<数字>dvw` 以及 `h-screen`、`w-screen`、`size-screen` 提供动态视口单位及传统视口单位回退；主题色支持 `primary` 系列类。避免运行时拼接无法被 UnoCSS 扫描的类名。
- 使用 Naive UI 的主题及组件语义色处理文字、背景、边框和状态；自定义界面优先复用现有主题变量及 UnoCSS 类，如 `text-primary`、`bg-primary-*` 或 `var(--color-primary)`。主色可由用户切换，`src/utils/theme.ts` 会同步 CSS 变量与 Naive UI 主题，因此不要把默认主色硬编码到新界面中。
- 浅色、深色及系统主题由 `src/components/AppProvider/index.vue` 和 `src/stores/modules/app.ts` 管理。新增样式应检查两种主题下的文字、背景、边框和交互状态；需要固定颜色时确认其语义及对比度，不要假定背景始终为白色。
- 图标优先复用项目现有 Iconify 图标和 `SvgIcon` 组件：`icon="mdi:home"` 使用 Iconify 名称；静态图标也可使用 UnoCSS 的 `i-集合:图标` 类。菜单元数据参考相邻页面的 `icon` 或 `localIcon`，由 `MenuIcon` 渲染。
- 本地 SVG 放在 `src/assets/svg-icons/`，通过 `i-local-文件名` 使用；加载和 safelist 配置见 `uno.config.ts`。动态传入的图标类需确认 UnoCSS 能生成对应样式，避免在运行时拼接无法扫描到的类名。保持图标大小、颜色和交互反馈与周边界面一致。

## 常用命令和验证

- `pnpm install --frozen-lockfile`：按锁文件安装依赖。
- `pnpm dev`：启动开发服务器；`pnpm dev:prod` 使用生产模式。
- `pnpm build`：生产构建；`pnpm build:test`：测试环境构建。
- `pnpm type-check`：运行 Vue/TypeScript 类型检查。
- `pnpm lint` 和 `pnpm format` 会自动修改文件；检查局部修改时可使用 `pnpm exec eslint <文件>` 或对应的 Prettier 检查命令，避免无关改动。
- 根据改动范围选择验证：界面或路由改动应检查相关页面及必要的响应式、主题和导航行为；构建配置或共享代码改动应运行适当的构建和类型检查。说明未执行的检查及原因。

## 部署与发布

- `pnpm run deploy` 是交互式生产发布命令，会构建并部署到服务器、提交版本及更新日志、创建标签并推送分支和标签。它会改变生产环境和远程仓库，只有用户明确要求发布时才运行；不要把它当作普通验证命令。
- 发布前要求 Git 工作区干净。脚本生成并确认更新日志后，将其保存到 `.github/release-notes/`；`.github/workflows/release.yml` 在版本标签推送后使用该日志创建 GitHub Release。Release 在 GitHub Actions 中异步完成，应分别确认工作流结果。
- 部署依赖生产环境配置、SSH、Docker 和 Git 远程权限。修改发布流程时，同时检查 `deploy/deploy.mjs`、`deploy/deploy.sh`、Dockerfile、Nginx 配置和 Release 工作流的路径及行为；不要在检查时泄露生产配置。
- README 中关于发布的说明可能滞后于实现；涉及发布行为时以当前脚本和工作流为准，并在适用时同步更新文档。
