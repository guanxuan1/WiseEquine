# 用 Docker 发布门户

## 在服务器直接运行 Compose

在已安装 Docker Engine、Buildx 和 Compose 插件的 Linux 服务器上，准备好代码，然后从仓库根目录运行下面的命令。Compose 会构建两只本地镜像，再启动门户、IMS 和专题目录 API。更新代码后可运行同一条命令。

```bash
docker compose up -d --build
```

默认站点入口是 `http://127.0.0.1:8088`，可供同一台主机的 HTTPS 网关转发。若通过服务器 IP 直接访问，可执行 `EQUINE_HTTP_BIND=0.0.0.0 docker compose up -d --build`，放行 TCP 8088 后访问 `http://服务器IP:8088`。通过 `EQUINE_HTTP_PORT` 可改用其他端口。用 `docker compose ps` 查看容器健康状态，用 `docker compose logs --tail 100` 查日志。

这三种发布方式共用 `grassland-equine` Compose 项目。同一台服务器选择一种发布方式，让容器和发布记录保持一致。

## 上传源码压缩包自动发布

Linux 主机需要 Docker Engine、Buildx、Compose 插件、Python 3、Bash 和 `flock`。以下以已有的 SSH 账号 `equine-deploy` 为例，使用该账号上传和运行。上传目录只对有权发布代码的账号开放，因为压缩包中的 Dockerfile 会在主机上构建。

在服务器仓库根目录一次性安装脚本、运行配置和 systemd 服务。

```bash
sudo usermod -aG docker equine-deploy
sudo install -d -m 0750 -o equine-deploy -g "$(id -gn equine-deploy)" \
  /opt/grassland-equine /opt/grassland-equine/incoming
sudo install -m 0755 grassland-equine/deploy/deploy-package.py \
  grassland-equine/deploy/release.sh /opt/grassland-equine/
sudo install -m 0644 grassland-equine/deploy/compose.yaml /opt/grassland-equine/compose.yaml
sudo install -m 0644 grassland-equine/deploy/equine-upload.service /etc/systemd/system/
sudo -u equine-deploy -H docker info --format '{{.OSType}}'
```

使用其他 SSH 账号时，把命令里的 `equine-deploy` 和 `/etc/systemd/system/equine-upload.service` 里的 `User=` 改为该账号。启动服务后，systemd 会在服务器重启时自动恢复监听。[systemd 服务文档](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now equine-upload.service
sudo journalctl -u equine-upload.service -f
```

启动常驻服务前，可以用 `sudo -u equine-deploy -H python3 /opt/grassland-equine/deploy-package.py --once` 处理当前上传目录中的包，执行完即退出。

以后只需上传完整源码压缩包。支持 `.tar.gz`、`.tgz`、`.zip`，包内可直接放仓库根目录内容，也可多套一层目录。打包时保留根目录的 `compose.yaml` 和完整的 `grassland-equine/`。例如在开发机的仓库根目录执行以下命令，替换 `SERVER` 为服务器地址。`git archive` 打包当前提交里的文件。每次发布可在包名中加上日期或提交号。

```bash
git archive --format=tar.gz --prefix=wiseequine/ -o ../wiseequine-release.tar.gz HEAD
rsync -a ../wiseequine-release.tar.gz equine-deploy@SERVER:/opt/grassland-equine/incoming/
```

用 SFTP 时先上传为 `wiseequine-release.tar.gz.part`，传完再去掉 `.part`。脚本在旧站运行期间校验、解压并构建新镜像，然后停止旧容器、启动新版并烟测。新版启动或烟测失败时会尝试恢复旧版。成功包进入 `processed/` 下的版本目录，失败包进入 `failed/` 下的版本目录，详细原因可查服务日志。

接管同名且直接由 Compose 运行的现有项目时，如果没有 `runtime.env`，脚本沿用当前站点绑定与端口。新站默认 `127.0.0.1:8088`。需要指定公网监听或更换端口时，在 `/opt/grassland-equine/runtime.env` 写入 `EQUINE_HTTP_BIND=0.0.0.0` 或 `EQUINE_HTTP_PORT=8088` 等实际配置。文件会在处理下一个包时读取。

需要主动恢复上一成功版本时，在服务器执行 `sudo -u equine-deploy -H bash /opt/grassland-equine/release.sh rollback`。

## 通过 Jenkins 发布

Jenkins 在生产 Linux 主机上的 `equine-production` 节点构建镜像，再用同一个 Docker Engine 启动 Compose 项目 `grassland-equine`。`web` 提供门户和 `/ims/`，并把 `/api/` 转发给 `api`。默认入口为 `127.0.0.1:8088`，Java 服务的 8080 只在容器网络内使用。当前使用应用随包发布的只读目录，首次部署无需创建数据库或配置模型密钥。

### 1. 准备生产主机

1. 安装 Docker Engine、Docker Buildx 和 Compose 插件。节点需要 Git、Bash、`flock`（通常由 `util-linux` 提供）以及受现有 Jenkins 版本支持的 Java。主机上的 Java 用于连接 Jenkins，应用所需的 Java 21、Maven 和 Node.js 由镜像提供。首次构建环境须能拉取 Docker Hub 镜像，访问 Maven Central、`registry.npmjs.org` 和 `registry.npmmirror.com`。[Docker Engine 安装](https://docs.docker.com/engine/install/) · [Jenkins Java 支持表](https://www.jenkins.io/doc/book/platform-information/support-policy-java/)
2. 使用专用执行账号。以下以已经创建的 Linux 账号 `jenkins-deploy` 为例。执行账号加入 Docker 组相当于获得宿主机管理员权限，只让可信的发布任务使用此节点。[Docker 权限说明](https://docs.docker.com/engine/install/linux-postinstall/)

   ```bash
   sudo usermod -aG docker jenkins-deploy
   sudo install -d -m 0750 -o jenkins-deploy -g "$(id -gn jenkins-deploy)" /opt/grassland-equine
   sudo -u jenkins-deploy -H docker info --format '{{.OSType}}'
   sudo -u jenkins-deploy -H docker buildx version
   sudo -u jenkins-deploy -H docker compose version
   sudo -u jenkins-deploy -H docker compose up --help | grep -- --wait
   ```

   `docker info` 应输出 `linux`。账号加入 Docker 组后，已有的 Jenkins 节点进程需重新连接以取得新组权限。

3. 核对宿主机的 8088 端口。端口已占用时，以执行账号创建 `/opt/grassland-equine/runtime.env`，填入空闲端口，同时更新下文宿主机网关的代理地址。公网访问经宿主机网关，通常保留回环绑定。

   ```dotenv
   EQUINE_HTTP_BIND=127.0.0.1
   EQUINE_HTTP_PORT=8088
   ```

### 2. 设置 Jenkins

在 Jenkins 中确认已安装 Pipeline（含 Declarative Pipeline）和 Git 插件。

1. 将代码合入 Jenkins 可读取仓库的 `wiseequine-main` 分支。私有仓库在 Jenkins **Credentials** 中添加具备读取权限的 Git 凭据。
2. 在 **Manage Jenkins → Nodes** 配置生产 Linux 节点，标签填 `equine-production`，执行器填 `1`，用途选择仅运行匹配标签的作业。若 Jenkins 控制器本身在容器内，可安装 **SSH Build Agents** 插件，添加 `SSH Username with private key` 凭据，并通过 SSH 登录生产宿主机上的执行账号。节点的主机地址须能从 Jenkins 控制器访问，主机密钥用受信任的指纹校验方式配置。远程工作目录使用该账号可写的路径，例如 `/home/jenkins-deploy/agent`。[Jenkins 节点配置](https://www.jenkins.io/doc/book/using/using-agents/)
3. 新建 **Pipeline** 作业。Definition 选 **Pipeline script from SCM**，SCM 选 **Git**，填写仓库地址和凭据。仓库名保留默认 `origin`，Branch Specifier 填 `*/wiseequine-main`，Script Path 填 `Jenkinsfile`。[Jenkins Pipeline 配置](https://www.jenkins.io/doc/book/pipeline/getting-started/)
4. 首次点击 **Build Now**，等默认 `build` 成功。随后用 **Build with Parameters** 选择 `ACTION=deploy` 发布。两只容器通过健康检查后，流水线会从 Nginx 检查首页、专题深链接、IMS 两个入口，以及目录接口的 JSON。要让后续提交自动做构建检查，可在作业触发器启用 **Poll SCM**，例如 `H/5 * * * *`。自动触发使用默认 `build`，发布仍由 `deploy` 执行。

**公开配置。** 如果已有正式产业服务地址或前端 Sentry DSN，可在 Jenkins 节点的环境变量中填写 `VITE_BREEDING_SITE_URL`、`VITE_RANCH_SITE_URL`、`VITE_TRADE_SITE_URL`、`VITE_RACING_SITE_URL`、`VITE_SENTRY_DSN`。这些值在构建时进入浏览器资源，修改后需重新发布。门户构建固定从同源 `/api/v1` 读取目录。

### 3. 接入域名并验收

先在生产主机执行。修改过 `EQUINE_HTTP_PORT` 时替换示例端口。

```bash
docker ps --filter label=com.docker.compose.project=grassland-equine
curl -fsSI http://127.0.0.1:8088/stories/sunflower
curl -fsSI 'http://127.0.0.1:8088/ims/system/?hall=opc'
curl -fsS http://127.0.0.1:8088/api/v1/portal/topics
```

公网发布时，将正式域名解析到生产网关，在网关的 HTTPS 站点将整个域名转发到宿主机入口，保留原路径、查询参数和 Host，传递 `X-Forwarded-Proto`。如果现有 HTTPS 网关是同主机上运行的 Nginx，可在相应的 `server` 里配置下面的 `location`，再执行 `sudo nginx -t` 和 `sudo systemctl reload nginx`。若网关本身在容器内，其 `127.0.0.1` 指向该容器，需要配置能够访问站点容器的网络目标。

```nginx
location / {
    proxy_pass http://127.0.0.1:8088;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

如主机还没有 HTTPS 网关且公网 TCP 80、443 可用，可直接使用宿主机 Caddy。在 Caddyfile 填写正式域名及 `reverse_proxy 127.0.0.1:8088`，由 Caddy 申请与更新证书。[Caddy HTTPS 配置](https://caddyserver.com/docs/quick-starts/https)

从公网打开首页，刷新 `/stories/sunflower`，分别打开 `/ims/system/?hall=opc` 和 `/ims/system/?hall=training`，播放一段站内视频，再检查 `/api/v1/portal/topics`。当前目录预期返回 HTTP 200、业务码 `0` 和三个专题。最终验收另行核对正式域名、媒体、站务联系方式和备案资料。

### 4. 回退与故障定位

新版本的 Compose 健康检查或烟测失败时，流水线会尝试恢复上一个成功版本。首次发布失败时会撤掉本次启动的服务。已有两次成功发布后，可用 **Build with Parameters → `ACTION=rollback`** 切回上一个成功版本。脚本会使用当时的 Compose、端口配置和两只镜像，继续执行健康检查和烟测。

- `/opt/grassland-equine/state` 两行从上到下记录当前版本和上一版本，各自对应 `releases/` 下的目录。`images` 文件记录该版本的两只镜像。日常清理镜像时保留当前和上一版本的标签，因为回退从同一个 Docker Engine 读取镜像。
- Jenkins 暂时不可用时，可在生产主机已有的仓库检出中，用部署账号执行 `bash grassland-equine/deploy/release.sh rollback`。
- 查看日志可运行 `docker ps -a --filter label=com.docker.compose.project=grassland-equine`，再用 `docker logs --tail 100 <容器名>` 查看对应服务。如果构建停在等待执行器，检查 `equine-production` 节点状态与标签。如果 Docker 权限被拒，使用实际执行账号复测 `docker info`，重新连接节点。
- 单机替换容器可能短暂中断服务。门户 HTML 每次重新验证，带哈希的构建资源长期缓存。已打开的旧页面若在发布后访问旧版分块，会使用现有页面加载恢复逻辑重新加载，必要时手动刷新。对当前公开只读目录，回退只涉及镜像和运行配置。
