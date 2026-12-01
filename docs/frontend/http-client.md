# Axios 统一请求规范

后端 JSON 接口统一走 `src/api/http/client.ts` 导出的 `http`。功能模块选择明确的 HTTP 方法、组织业务参数并校验返回值。页面调用功能模块的函数，例如 `fetchPortalTopics(signal)`。在 `*.api.ts` 导入公共客户端，Axios 实例和两个拦截器由传输层维护。[公共客户端](../../grassland-equine/frontend/src/api/http/client.ts) · [已接通的专题目录](../../grassland-equine/frontend/src/features/portal/api/topics.api.ts)

## 五种方法

| 用途 | 调用形式 |
| --- | --- |
| 查询 | `http.get(path, isData, options?)` |
| 创建资源或提交动作 | `http.post(path, body, isData, options?)` |
| 完整替换资源 | `http.put(path, body, isData, options?)` |
| 更新部分字段 | `http.patch(path, body, isData, options?)` |
| 删除资源 | `http.delete(path, isData, options?)` |

- 每个方法返回 `Promise<T>`。`isData` 的类型是 `(value: unknown) => value is T`，调用成功时拿到已校验的业务数据。公共信封只在客户端解析一次。
- `path` 从业务路径开始，例如 `/portal/topics`。客户端基址默认是 `/api/v1`。动态路径段先按字段约束验证，再用 `encodeURIComponent` 编码。查询参数通过 `options.params` 传入。数组编码为重复键，例如 `{ group: ['mare', 'foal'] }` 产生 `group=mare&group=foal`。
- 所有方法均可传 `options.signal`。GET 仅接收查询与取消选项。POST、PUT、PATCH 的第二个参数是 JSON 正文，无正文动作显式传 `undefined`。DELETE 默认无正文，消费方和提供方约定需要正文时通过 `options.body` 传入。
- 正文传对象、数组或 JSON 标量，由客户端序列化。传 `null` 会发送 JSON 的 `null`，传 `undefined` 会省略正文和 `Content-Type`。将 JSON 文本作为字符串传入时，服务端读到的是字符串。
- 成功操作如果没有业务数据，双方约定返回 `{"code":"0","message":"success","data":null}` 并使用 `(value: unknown): value is null => value === null` 校验。裸 204 和空正文会触发 `INVALID_RESPONSE`。文件上传、下载的媒体类型与错误协议在相应功能接入时单独定义。

## 读取已发布专题

现有目录接口要求每个已发布的专题恰好出现一次，标题有内容。守卫同时检查条数、标识和重复项。功能 API 直接返回后端顺序，页面无需再次排序或从响应中取 `.data`。[目录守卫与请求函数](../../grassland-equine/frontend/src/features/portal/api/topics.api.ts) · [专题模型](../../grassland-equine/frontend/src/features/portal/content/navigation.ts)

```ts
// src/features/portal/api/topics.api.ts
import { http } from '../../../api/http/client'
import { publishedTopics, type PortalTopic } from '../content/footer'

function isTopicList(value: unknown): value is PortalTopic[] {
  if (!Array.isArray(value) || value.length !== publishedTopics.length) return false
  const unseen = new Set<string>(publishedTopics.map(topic => topic.slug))
  return value.every((topic: unknown) =>
    typeof topic === 'object' && topic !== null
    && 'title' in topic && typeof topic.title === 'string' && topic.title.trim().length > 0
    && 'slug' in topic && typeof topic.slug === 'string' && unseen.delete(topic.slug))
}

export function fetchPortalTopics(signal: AbortSignal) {
  return http.get('/portal/topics', isTopicList, { signal })
}
```

单个页面拥有的查询由该页面的钩子管理取消。专题目录跨页共用，由 Zustand store 持有在途请求。最后一个使用者离开时取消未完成的读取，已成功的目录在本次浏览会话内复用。公共头与首页页脚首次即可展示随版本发布的专题，加载失败时保留可访问链接并在下次进入时重试。[目录订阅与清理](../../grassland-equine/frontend/src/features/portal/hooks/usePortalTopics.ts)

## 写入功能的接口写法

下面是本地模拟服务的专题草稿示例。正式门户现阶段提供公开目录的 GET 接口。接入真实写入功能时，把路径、请求字段和返回类型换成该业务已约定的契约。

```ts
// 示例放置位置：src/features/portal/api/topic-drafts.api.ts
import { http } from '../../../api/http/client'

interface Draft {
  id: string
  title: string
}

function isDraft(value: unknown): value is Draft {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'string'
    && 'title' in value && typeof value.title === 'string'
}

const isEmptyResult = (value: unknown): value is null => value === null
const drafts = '/example/topic-drafts'

export function createDraft(title: string, signal?: AbortSignal) {
  return http.post(drafts, { title }, isDraft, { signal })
}

export function replaceDraft(draft: Draft, signal?: AbortSignal) {
  return http.put(`${drafts}/${encodeURIComponent(draft.id)}`, { title: draft.title }, isDraft, { signal })
}

export function renameDraft(id: string, title: string, signal?: AbortSignal) {
  return http.patch(`${drafts}/${encodeURIComponent(id)}`, { title }, isDraft, { signal })
}

export function removeDraft(id: string, signal?: AbortSignal) {
  return http.delete(`${drafts}/${encodeURIComponent(id)}`, isEmptyResult, { signal })
}
```

## 拦截器与错误边界

1. **请求拦截器**在发送前检查业务路径，拒绝绝对 URL、协议相对 URL 和逃离接口基址的路径。统一发送 `Accept: application/json`，有 JSON 正文时添加 `Content-Type: application/json`。新增功能通过方法参数传值，实例配置和 `method` 留在公共层。
2. **响应拦截器**读取 HTTP 状态、响应媒体类型与服务端 `{ code, message, data }`。支持 `application/json` 和 `application/*+json`，可以带 `charset` 参数。HTTP 为 2xx 且 `code === "0"` 才解包成功。`message` 用于协议说明，业务分支读取 `code`。解包得到的值仍为 `unknown`，通过功能守卫后才交给调用者。
3. **展示反馈**由消费该用例的 hook 或页面负责。预期业务码映射到本地提示，可操作的错误保留用户输入，未知错误给出可恢复说明。此层可以通过 `error instanceof ApiError` 读取 `code` 与 `status`。远端原始文本、异常堆栈与底层 Axios 配置留在展示边界之外。[ApiError](../../grassland-equine/frontend/src/api/http/api-error.ts)

| 条件 | 调用方收到的结果 | 处理方式 |
| --- | --- | --- |
| 服务端返回有效的非零业务码 | `ApiError` 携带服务端码和 HTTP 状态 | 已知码使用该功能说明。未知码给出通用恢复入口。 |
| 非成功 HTTP 状态，缺少有效的业务错误信封 | `HTTP_ERROR` 和实际 HTTP 状态 | 按状态处理。5xx 或代理异常保留可重试页面。 |
| 2xx 的 HTML、坏 JSON、缺字段，或业务数据守卫失败 | `INVALID_RESPONSE` 和 HTTP 状态 | 按接口故障处理并核对提供方契约。 |
| 请求路径不符合约定 | `INVALID_PATH`，状态 0 | 修正功能 API 的路径或参数拼装。 |
| 超过默认 15 秒，或网络中断 | `TIMEOUT` 或 `NETWORK_ERROR`，状态 0 | 读操作可以由用户重试。写入结果不确定时先按业务约定核对状态。 |
| 调用方主动取消 | 取消原因，默认是名为 `AbortError` 的异常 | 用本次 `signal.aborted` 识别，停止本次更新。 |

## 开发与发布配置

| 配置 | 开发与部署用法 |
| --- | --- |
| `VITE_API_BASE_URL` | 客户端基址默认为 `/api/v1`。业务接口统一使用相对于此基址的路径。 |
| `EQUINE_API_TARGET` | Vite 开发服务器将同源 `/api/` 代理到该地址，默认 `http://127.0.0.1:8080`。 |
| `VITE_PORTAL_API_ENABLED` | 开发模式默认为 `true`，静态生产构建默认为 `false`。联机生产在构建时设置为 `true`，并给站点网关配置 `/api/` 转发。 |

修改 Vite 环境变量后重启开发服务或重新构建。调试时从浏览器 Network 同时检查请求地址、HTTP 状态和信封的业务码，再核对功能守卫拒绝了哪个字段。若专题请求得到 SPA 的 HTML，先检查开发代理或生产网关的路由顺序。[Vite 代理配置](../../grassland-equine/frontend/vite.config.ts) · [前后端启动说明](../../grassland-equine/README.md)
