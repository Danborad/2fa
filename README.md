# 🔐 2FA（Docker 自托管定制版）

本项目是基于 **[wuzf/2fa](https://github.com/wuzf/2fa)** 的二次开发分支，专注于**脱离 Cloudflare、开箱即用的 Docker 自托管部署**及日常高频使用体验优化。

> 原版项目完整特性、使用文档与 Cloudflare Workers 部署说明请移步上游仓库：<https://github.com/wuzf/2fa>

---

## ✨ 二开定制内容

1. **🐳 彻底脱离 Cloudflare，原生 Docker 自托管**
   - 使用 **Node.js 22 + 内置 `node:sqlite`** 完整替代 Cloudflare Workers KV、Durable Objects 与 Cron 定时任务，单文件持久化至 `/data/2fa.db`（WAL 模式），零外部数据库依赖。
   - 新增多架构 GitHub Actions 工作流（`.github/workflows/docker-publish.yml`），自动构建并发布 `linux/amd64` 与 `linux/arm64` 镜像至 `ghcr.io/danborad/2fa:latest`。

2. **🌐 局域网 HTTP 与反代 HTTPS 无缝兼容**
   - 后端支持 `COOKIE_SECURE=auto`，自动根据请求协议及 `X-Forwarded-Proto` 切换 Cookie 属性，纯 HTTP 访问时自动剥离 `upgrade-insecure-requests`。
   - 移除初始化页与登录弹窗的局域网 HTTP 拦截警告，NAS / 内网 IP 访问开箱即用。

3. **🎨 60+ 离线内置高清矢量图标 + 本地缓存**
   - 内置覆盖 Google、Gmail、Microsoft/Outlook/Hotmail、AWS、OpenAI/ChatGPT、xAI/Grok、GitHub、Cloudflare、Docker、阿里云、腾讯云、华为云、甲骨文（Oracle）、微信、支付宝、QQ 等常见服务的矢量 SVG 图标，内网或弱网环境下零外网请求秒开。
   - 未内置的自定义域名优先查询本地 SQLite 缓存，未命中时再走多源并发竞速回源并自动缓存。

4. **🗂️ 更聪明的自动服务分组**
   - 支持直接从作为服务名的邮箱地址（含尾部备注）识别邮件服务商并归入对应家族（如 `alice@gmail.com` → **Google**、`bob@hotmail.com备注` → **Microsoft**）。
   - 支持英文/数字/中文边界分词与中文别名映射（如 `aws194` → **Amazon**、`gpt2` → **OpenAI**、`grok3` → **xAI**、`甲骨文` → **Oracle**）。

5. **📐 紧凑卡片密度、倒计时预警与细节打磨**
   - **卡片密度切换**：在右上角 **显示与排序** 中新增 **标准 / 紧凑 / 极简** 三档卡片密度（默认 **紧凑**，本地持久化且首屏无闪烁），单屏可展示更多账户。
   - **醒目倒计时预警**：卡片顶部进度条加粗至 `4px` 并增加清晰底槽，支持 **绿色（充足）→ 橙黄（临近过期）→ 红色（即将过期）** 动态变色提醒。
   - **设置密码体验优化**：加粗密码强度条，5 项复杂度要求实时亮绿打钩，仅在全部满足且两次密码一致时允许点击「完成设置」。
   - **界面精简与层级修复**：精简页脚仅保留个人仓库链接与版本号；修复展开右下角 `+` 操作菜单时顶部搜索栏未被遮罩覆盖的层级问题。

---

## 📸 界面预览

|          紧凑视图 · 自动分组 · 内置离线图标          |             显示与排序 · 卡片密度切换              |
| :--------------------------------------------------: | :------------------------------------------------: |
| ![主界面紧凑视图](docs/images/demo-main-compact.png) | ![卡片密度设置](docs/images/demo-density-menu.png) |

|        首次设置管理密码（实时校验亮绿）         |
| :---------------------------------------------: |
| ![首次设置管理密码](docs/images/demo-setup.png) |

---

## 🚀 Docker Compose 快速部署

### 1. 创建 `docker-compose.yml`

```yaml
services:
  2fa:
    image: ghcr.io/danborad/2fa:latest
    container_name: 2fa
    restart: unless-stopped
    mem_limit: 512m
    ports:
      - '8787:8787'
    volumes:
      - ./data:/data
    environment:
      PORT: '8787'
      HOST: '0.0.0.0'
      DATA_DIR: '/data'
      ENVIRONMENT: 'production'
      # auto: 自动适配局域网 HTTP 与反代 HTTPS（推荐）
      COOKIE_SECURE: 'auto'
      # 强烈建议配置并妥善保存该密钥（用于加密存储的 2FA 密钥和同步凭据）
      # 生成命令: openssl rand -base64 32
      ENCRYPTION_KEY: ''
      LOG_LEVEL: 'INFO'
      # 每日自动备份开关与 UTC 小时（16 对应北京时间 00:00）
      BACKUP_CRON_ENABLED: 'true'
      BACKUP_CRON_UTC_HOUR: '16'
      TZ: 'Asia/Shanghai'
```

### 2. 启动与升级

```bash
# （可选）生成 256 位数据加密密钥并填入 docker-compose.yml 的 ENCRYPTION_KEY
openssl rand -base64 32

# 启动服务
docker compose up -d

# 后续拉取最新镜像原地升级
docker compose pull && docker compose up -d
```

启动后访问 `http://<你的服务器IP>:8787`，首次打开按提示设置管理密码即可开始使用（数据保存在 `./data/2fa.db`）。

### 3. 本地源码构建（二开调试）

如需修改源码后本地构建运行，可使用仓库自带的 [docker-compose.build.yml](docker-compose.build.yml)：

```bash
docker compose -f docker-compose.build.yml up -d --build
```

### 4. 环境变量说明

| 变量名                 | 默认值  | 说明                                                               |
| :--------------------- | :------ | :----------------------------------------------------------------- |
| `PORT`                 | `8787`  | 容器内部监听端口                                                   |
| `DATA_DIR`             | `/data` | SQLite 数据库持久化目录（`2fa.db`）                                |
| `ENCRYPTION_KEY`       | 空      | AES-GCM 256 位主加密密钥（强烈建议设置并离线备份）                 |
| `COOKIE_SECURE`        | `auto`  | `auto` 自动识别 HTTP/HTTPS；`true` 强制 HTTPS；`false` 允许纯 HTTP |
| `BACKUP_CRON_ENABLED`  | `true`  | 是否开启每日定时本地/远程自动备份                                  |
| `BACKUP_CRON_UTC_HOUR` | `16`    | 定时备份触发小时（UTC 时间，`16` 即北京时间 `00:00`）              |
| `LOG_LEVEL`            | `INFO`  | 日志级别：`DEBUG` / `INFO` / `WARN` / `ERROR`                      |

---

## 📄 开源许可

本项目遵循 [MIT License](LICENSE) 开源，感谢原项目 **[wuzf/2fa](https://github.com/wuzf/2fa)** 的优秀基础设计。
