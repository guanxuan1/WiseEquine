<#
.SYNOPSIS
    内蒙古马业项目的本地启动入口。

.DESCRIPTION
    在仓库根目录执行本脚本，一并起本地开发环境：

      · 后端  专题目录服务（Spring Boot），默认 127.0.0.1:8080
      · 前端  门户与专题（Vite），默认 http://127.0.0.1:5173
      · 基因星图与繁育厅（IMS）由前端的 Vite 插件自动拉起，端口 5176

    前端的 Vite 插件会在需要时装 IMS，所以这里不单独管它。

    首次运行会补装前端依赖；后端产物缺失时用 Maven Wrapper 构建。
    依赖安装与构建都不在脚本里静默跳过，失败会明确报出来。

.PARAMETER FrontendPort
    前端开发服务器端口，默认 5173。

.PARAMETER BackendPort
    后端 HTTP 端口，默认 8080。前端的开发代理会跟着这个端口走。

.PARAMETER SkipBackend
    不启动后端。只调试页面时可加这个开关，此时专题目录回落到随包发布的四条链接。

.PARAMETER SkipFrontend
    不启动前端。只调试接口时可加这个开关。

.PARAMETER Rebuild
    强制重新构建后端产物，不复用已有的 JAR。

.EXAMPLE
    .\start-dev.ps1

.EXAMPLE
    .\start-dev.ps1 -FrontendPort 5175 -BackendPort 8081
#>

[CmdletBinding()]
param(
    [int]$FrontendPort = 5173,
    [int]$BackendPort = 8080,
    [switch]$SkipBackend,
    [switch]$SkipFrontend,
    [switch]$Rebuild
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$Root = $PSScriptRoot
$Frontend = Join-Path $Root 'grassland-equine/frontend'
$Backend = Join-Path $Root 'grassland-equine/backend'
$Logs = Join-Path $Root 'logs'
$BackendJarName = 'grassland-equine-service-0.1.0-SNAPSHOT.jar'

function Write-Step { param([string]$Text) Write-Host "==> $Text" -ForegroundColor Cyan }
function Write-Info { param([string]$Text) Write-Host "    $Text" -ForegroundColor Gray }
function Write-Warn { param([string]$Text) Write-Host "    $Text" -ForegroundColor Yellow }
function Write-Err { param([string]$Text) Write-Host "    $Text" -ForegroundColor Red }

function Test-Port {
    param([int]$Port)
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $task = $client.ConnectAsync('127.0.0.1', $Port)
        if (-not $task.Wait(500)) { return $false }
        return $client.Connected
    } catch {
        return $false
    } finally {
        $client.Dispose()
    }
}

function Wait-Port {
    param([int]$Port, [int]$TimeoutSec = 120)
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    while ((Get-Date) -lt $deadline) {
        if (Test-Port -Port $Port) { return $true }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

function Test-Api {
    param([int]$Port)
    try {
        $response = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/api/v1/portal/topics" -TimeoutSec 5 -UseBasicParsing
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

function Get-NodeVersion {
    # node -v 写 stdout，但版本检查工具链时统一按「取第一行文本」处理，
    # 不要让 stderr 在 ErrorActionPreference=Stop 下变成终止错误。
    $previous = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $raw = & node -v 2>$null | Select-Object -First 1
        if (-not $raw) { return $null }
        return ("$raw" -replace '^v', '').Trim()
    } catch {
        return $null
    } finally {
        $ErrorActionPreference = $previous
    }
}

function Get-JavaVersion {
    # java -version 把版本写进 stderr。在 Stop 模式下这条原生命令会抛终止错误，
    # 所以这里先把偏好降为 Continue，取到文本后再恢复。
    $previous = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $raw = & java -version 2>&1 | Select-Object -First 1
        if (-not $raw) { return $null }
        if ("$raw" -match 'version "(\d+)') { return [int]$Matches[1] }
        return $null
    } catch {
        return $null
    } finally {
        $ErrorActionPreference = $previous
    }
}

# 版本比较：$Actual 不低于 $Required 时返回 true。
function Test-VersionAtLeast {
    param([string]$Actual, [int]$RequiredMajor, [int]$RequiredMinor = 0)
    $parts = $Actual.Split('.')
    $major = [int]$parts[0]
    $minor = if ($parts.Count -gt 1) { [int]($parts[1] -replace '[^0-9]', '') } else { 0 }
    if ($major -gt $RequiredMajor) { return $true }
    if ($major -lt $RequiredMajor) { return $false }
    return $minor -ge $RequiredMinor
}

$backendProcess = $null

try {
    Write-Host ''
    Write-Host '内蒙古马业项目 · 本地启动' -ForegroundColor Green
    Write-Host '仓库根目录：' -NoNewline
    Write-Host $Root -ForegroundColor Gray
    Write-Host ''

    # ── 一、前置条件 ─────────────────────────────────────────────
    Write-Step '检查运行环境'

    $nodeVersion = Get-NodeVersion
    if (-not $nodeVersion) {
        Write-Err '没有找到 Node.js。请安装 22.12 或更高版本后重试。'
        exit 1
    }
    if (-not (Test-VersionAtLeast -Actual $nodeVersion -RequiredMajor 22 -RequiredMinor 12)) {
        Write-Err "Node.js 版本 $nodeVersion 过低，package.json 要求 22.12 或更高。"
        exit 1
    }
    Write-Info "Node.js $nodeVersion"

    if (-not $SkipBackend) {
        $javaVersion = Get-JavaVersion
        if (-not $javaVersion) {
            Write-Err '没有找到 Java。后端需要 JDK 21，请安装后重试。'
            exit 1
        }
        if ($javaVersion -lt 21) {
            Write-Err "Java 版本 $javaVersion 过低，后端需要 JDK 21。"
            exit 1
        }
        Write-Info "Java $javaVersion"
    }

    if (-not (Test-Path $Logs)) {
        New-Item -ItemType Directory -Path $Logs -Force | Out-Null
    }

    # ── 二、后端 ────────────────────────────────────────────────
    if (-not $SkipBackend) {
        Write-Step '后端 · 专题目录服务'

        if (Test-Port -Port $BackendPort) {
            if (Test-Api -Port $BackendPort) {
                Write-Info "端口 $BackendPort 上已有可用服务，直接复用，不再另起一个。"
            } else {
                Write-Err "端口 $BackendPort 已被占用，但上面的服务不响应专题目录接口。"
                Write-Err "请先停掉占用该端口的进程，或用 -BackendPort 换一个端口。"
                exit 1
            }
        } else {
            $jar = $null
            if (-not $Rebuild) {
                $candidates = @(
                    (Join-Path $Backend "equine-bootstrap/target/$BackendJarName"),
                    (Join-Path $Backend "equine-bootstrap/target/verify/$BackendJarName")
                )
                foreach ($candidate in $candidates) {
                    if (Test-Path $candidate) { $jar = $candidate; break }
                }
            }

            if (-not $jar) {
                Write-Info '没有找到后端产物，正在用 Maven Wrapper 构建……'
                Push-Location $Backend
                try {
                    & .\mvnw.cmd -DskipTests package
                } finally {
                    Pop-Location
                }
                if ($LASTEXITCODE -ne 0) {
                    Write-Err '后端构建失败，请先解决构建问题。'
                    exit 1
                }
                $jar = Join-Path $Backend "equine-bootstrap/target/$BackendJarName"
                if (-not (Test-Path $jar)) {
                    Write-Err "构建结束但没有找到产物：$jar"
                    exit 1
                }
            }

            Write-Info "使用产物 $(Split-Path $jar -Leaf)"
            $apiLog = Join-Path $Logs 'backend.log'
            $errLog = Join-Path $Logs 'backend.err.log'
            $backendProcess = Start-Process -FilePath 'java' `
                -ArgumentList @('-jar', $jar, "--server.port=$BackendPort", '--server.address=127.0.0.1') `
                -WorkingDirectory $Backend -PassThru -WindowStyle Hidden `
                -RedirectStandardOutput $apiLog -RedirectStandardError $errLog

            Write-Info '等待服务就绪……'
            if (-not (Wait-Port -Port $BackendPort -TimeoutSec 120)) {
                Write-Err "后端在 120 秒内没有在 $BackendPort 端口就绪。"
                Write-Err "日志见 $apiLog 与 $errLog。"
                exit 1
            }
            if (-not (Test-Api -Port $BackendPort)) {
                Write-Warn '服务已监听端口，但专题目录接口没有返回 200；页面会回落到随包发布的目录。'
            } else {
                Write-Info '专题目录接口已就绪。'
            }
        }
    }

    # ── 三、前端依赖 ────────────────────────────────────────────
    if (-not $SkipFrontend) {
        Write-Step '前端 · 门户与专题'

        if (-not (Test-Path (Join-Path $Frontend 'node_modules'))) {
            Write-Info '首次运行，正在安装前端依赖（npm ci）……'
            Push-Location $Frontend
            try {
                & npm ci
            } finally {
                Pop-Location
            }
            if ($LASTEXITCODE -ne 0) {
                Write-Err '前端依赖安装失败，请先解决安装问题。'
                exit 1
            }
        } else {
            Write-Info '前端依赖已就位。'
        }
    }

    # ── 四、启动前端 ────────────────────────────────────────────
    if (-not $SkipFrontend) {
        Write-Step "启动前端开发服务器：http://localhost:$FrontendPort"
        Write-Info '基因星图与繁育厅由 Vite 插件自动拉起（端口 5176）。'
        Write-Info 'Vite 默认只监听本机 IPv6 回环，用 localhost 打开；写 127.0.0.1 会连不上。'
        Write-Info '按 Ctrl+C 结束本脚本；后端会一并停掉。'
        Write-Host ''

        Push-Location $Frontend
        try {
            $env:EQUINE_API_TARGET = "http://127.0.0.1:$BackendPort"
            # 分隔符要加引号。PowerShell 调用原生命令时会把裸的 -- 当成自己的
            # 参数解析掉，npm 就收不到 vite 的端口参数了。
            & npm run dev '--' '--port' "$FrontendPort" '--strictPort'
        } finally {
            Pop-Location
        }
    }
} finally {
    if ($backendProcess -and -not $backendProcess.HasExited) {
        Write-Info '正在停止后端服务……'
        try {
            $backendProcess.Kill()
            $backendProcess.WaitForExit(5000) | Out-Null
        } catch {
            Write-Warn '后端服务未能正常停止，请在任务管理器里确认。'
        }
    }
}
