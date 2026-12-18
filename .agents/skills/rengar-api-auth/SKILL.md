---
name: rengar-api-auth
description: 在 rengar-admin 中修改接口调用、请求拦截、登录鉴权或按钮权限时使用。
---

# 接口与鉴权

先检查 `src/api/request.ts`、相关 `src/api/` 文件、`typings/app/api.d.ts` 和调用页面；以当前后端契约为准，不推测接口路径、权限码或响应字段。

- 在对应 `src/api/` 模块使用 `baseHttp`，参考 `src/api/setting/user.ts`，将业务 DTO/VO 放到现有类型组织中。拦截器对 HTTP 200 且业务码 `000000` 返回 `data`，调用者拿到的是业务数据；业务错误和 HTTP 错误会 reject 并提示。调用方常用 `await-to-js`，保持相邻代码的加载和错误处理方式，避免重复提示。
- 请求自动附带 token，401 会取消请求、清除认证状态并跳转登录；修改拦截器时检查并发请求、登录跳转及错误处理，不绕开这些行为。基础客户端位于 `packages/axios/index.ts`；服务地址与开发代理分别查看 `src/utils/service.ts`、`build/proxy/index.ts`，不要暴露环境配置中的凭据。
- 登录后 `src/stores/modules/auth.ts` 从用户详情的 `codes` 构建 `roleMap`。页面权限由路由守卫和菜单处理；按钮可参考现有 `v-role` 或 `useAuth`。当前数组判断为任一匹配，指令在 mounted 时移除无权限元素；不能把它视作服务端权限校验，也不要假设修饰符支持全部匹配。
- 参考相关页面检查加载、空状态、失败和成功刷新；涉及用户身份或权限变更时检查登录、未授权和退出流程。按改动运行类型检查及必要的界面或接口验证；没有可用后端时说明限制，不操作生产数据。
