---
name: rengar-route-menu
description: 在 rengar-admin 项目中创建或修改基于文件的路由、菜单分组、权限及页面元数据时使用。
---

# Rengar Admin 路由与菜单

适用于 Rengar Admin。先检查当前项目实现及邻近页面，按用户要求确定 URL、菜单层级、权限、布局和页面行为；不要假定本技能中的示例能替代当前代码。文件路由参考 [Vue Router 入门](https://router.vuejs.org/file-based-routing/)和[文件约定](https://router.vuejs.org/file-based-routing/file-based-routing)。

## 项目路由

- `build/plugins/router.ts` 将 `src/views` 配置为路由目录，排除各级 `components` 目录。`src/views/index.vue` 对应 `/`，`src/views/example/keep-alive/index.vue` 对应 `/example/keep-alive`，`src/views/setting/role/config/[id].vue` 对应 `/setting/role/config/:id`。采用邻近页面的目录结构；将非页面组件放入 `components/`。
- 路由与类型由插件生成；不要手工编辑 `typings/app/typed-router.d.ts` 或添加重复的手写路由。动态参数使用生成的类型名，参考 `src/views/setting/role/config/[id].vue`，不要猜测生成名称。
- 在页面的 `<script setup>` 中使用 `definePage({ meta: { ... } })` 配置元数据。先检查 `typings/app/modue.d.ts` 和相近页面以确认字段及用法。
- 官方 `_parent.vue` 通常是需要 `<RouterView>` 的嵌套路由组件；本项目在 `src/router/route-tree.ts` 中特别处理 `meta.group: true`：移除组件，只保留分组记录。因此纯菜单分组参考 `src/views/example/_parent.vue`，不要把需要渲染的父页面标记为 `group: true`。没有标题的目录节点会在菜单中提升其子项。
- 页面布局、路由树和 HMR 由 `src/router/route-tree.ts`、`src/router/index.ts` 和 `build/plugins/layout.ts` 配合处理；独立无布局页面参考 `src/views/login/index.vue`。不要为了普通页面改写路由基础设施。

## 菜单和权限

- 菜单从 `routeTree` 自动生成，查看 `src/stores/modules/menu.ts`。有 `meta.title` 的可见记录形成菜单；`order` 按同级升序排列，缺省为 0；`icon` 通常是 Iconify 名称，参考现有页面。
- `hideInMenu: true` 会隐藏该记录及其子树。详情页可设置 `activeMenu` 为已有可见菜单的绝对路径以保持高亮，参考角色配置页面；隐藏菜单不等于禁止访问。
- `roles` 支持字符串或字符串数组，权限判断在 `src/router/utils.ts` 和 `src/router/guard.ts`，数组匹配任意一个即可。菜单和导航均受权限影响；从现有接口/需求确认权限标识，勿猜测或擅自创建权限数据。若需要后端分配权限，说明前端变更不足以完成授权。
- 根据需求选择 `keepAlive`、`hideInTab`、`fixedInTab`、`href` 等字段，查看现有使用处验证语义；不要默认开启。根路径组件图标的特殊配置见 `src/router/config.ts`。

## 操作与验证

1. 检查邻近的页面、父分组及菜单结构，明确文件路径和实际生成的 URL；只新增需求所需页面及元数据。
2. 页面分组、可见菜单和详情页分别参照 `src/views/example/_parent.vue`、`src/views/example/keep-alive/index.vue`、`src/views/setting/role/config/[id].vue`；处理已有页面时保留其权限、导航和布局行为。
3. 根据改动运行 `pnpm type-check` 或 `pnpm build`，检查生成的类型和工作区变动；需要时在页面中验证直接访问及刷新、菜单层级与排序、详情页高亮、权限过滤、布局和缓存。无法验证时明确说明，不要执行生产部署。
