#!/usr/bin/env python3
"""Watch for uploaded source archives and publish them with Docker Compose."""

import argparse
import fcntl
import gzip
import os
from pathlib import Path, PurePosixPath
import shutil
import signal
import stat
import subprocess
import tarfile
import tempfile
import time
import uuid
import zipfile
import zlib


POLL_SECONDS = 5
ARCHIVE_SUFFIXES = (".tar.gz", ".tgz", ".zip")
RUNTIME_COMPOSE = Path("grassland-equine/deploy/compose.yaml")


def archive_path(root, name):
    relative = PurePosixPath(name)
    if relative.is_absolute() or ".." in relative.parts or "\\" in name:
        raise ValueError(f"压缩包路径越界 {name!r}")
    return root.joinpath(*relative.parts)


def extract_file(source, destination, mode):
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open("xb") as target:
        shutil.copyfileobj(source, target)
    destination.chmod(0o644 | (mode & 0o111))


def unpack(package, root):
    if package.name.lower().endswith(".zip"):
        with zipfile.ZipFile(package) as archive:
            for entry in archive.infolist():
                destination = archive_path(root, entry.filename)
                mode = entry.external_attr >> 16
                if stat.S_IFMT(mode) not in (0, stat.S_IFREG, stat.S_IFDIR):
                    raise ValueError(f"压缩包包含非普通文件 {entry.filename!r}")
                if entry.is_dir():
                    destination.mkdir(parents=True, exist_ok=True)
                else:
                    with archive.open(entry) as source:
                        extract_file(source, destination, mode)
        return

    with gzip.open(package, "rb") as data:
        with tarfile.open(fileobj=data, mode="r|") as archive:
            for entry in archive:
                destination = archive_path(root, entry.name)
                if entry.isdir():
                    destination.mkdir(parents=True, exist_ok=True)
                elif entry.isfile():
                    with archive.extractfile(entry) as source:
                        extract_file(source, destination, entry.mode)
                else:
                    raise ValueError(f"压缩包包含非普通文件 {entry.name!r}")
        # Read through the gzip trailer to detect an incomplete upload.
        while data.read(1024 * 1024):
            pass


def project_root(extracted):
    paths = [extracted, *(path for path in extracted.iterdir() if path.is_dir())]
    projects = [path for path in paths if (path / "compose.yaml").is_file()
                and (path / RUNTIME_COMPOSE).is_file()]
    if len(projects) != 1:
        raise ValueError("压缩包应包含一份完整的项目源码及根目录 compose.yaml")
    return projects[0]


def fingerprint(path):
    try:
        info = path.lstat()
    except FileNotFoundError:
        return None
    if not stat.S_ISREG(info.st_mode):
        return None
    return (info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns)


def deploy(package, expected, release_dir, release_script, version):
    with tempfile.TemporaryDirectory(prefix="package-", dir=release_dir) as work:
        extracted = Path(work)
        unpack(package, extracted)
        if fingerprint(package) != expected:
            return False
        project = project_root(extracted)
        web_image = f"grassland-equine-web:upload-{version}"
        api_image = f"grassland-equine-api:upload-{version}"
        environment = dict(os.environ, EQUINE_WEB_IMAGE=web_image, EQUINE_API_IMAGE=api_image,
                           EQUINE_RELEASE_DIR=str(release_dir), EQUINE_STOP_BEFORE_DEPLOY="1")
        compose = ["docker", "compose", "--project-name", "grassland-equine",
                   "--file", str(project / "compose.yaml")]
        runtime_env = release_dir / "runtime.env"
        if runtime_env.is_file():
            compose += ["--env-file", str(runtime_env)]
        subprocess.run([*compose, "build"], env=environment, check=True)
        if fingerprint(package) != expected:
            return False
        subprocess.run(["bash", str(release_script), "deploy", str(project / RUNTIME_COMPOSE),
                        web_image, api_image], env=environment, check=True)
        return True


def process(package, expected, release_dir, release_script):
    version = uuid.uuid4().hex
    print(f"开始处理 {package.name}", flush=True)
    try:
        if not deploy(package, expected, release_dir, release_script, version):
            return None
        destination = "processed"
    except (OSError, EOFError, ValueError, RuntimeError, tarfile.TarError,
            zipfile.BadZipFile, zlib.error, subprocess.CalledProcessError) as error:
        if fingerprint(package) != expected:
            return None
        print(f"部署失败 {package.name} · {error}", flush=True)
        destination = "failed"

    if fingerprint(package) == expected:
        result_dir = release_dir / destination / version
        result_dir.mkdir()
        result = result_dir / package.name
        package.rename(result)
        print(f"部署记录 {result}", flush=True)
    return destination == "processed"


def watch(release_dir, release_script, once):
    stopping = False

    def stop(_signal, _frame):
        nonlocal stopping
        stopping = True

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    incoming = release_dir / "incoming"
    previous = {}
    print(f"监听上传目录 {incoming}", flush=True)
    while not stopping:
        observed = {}
        failed = False
        for package in incoming.iterdir():
            if package.name.startswith(".") or not package.name.lower().endswith(ARCHIVE_SUFFIXES):
                continue
            expected = fingerprint(package)
            if expected is not None:
                observed[package] = expected
        for package, expected in sorted(observed.items(), key=lambda item: item[1][-1]):
            if stopping:
                break
            if once or previous.get(package) == expected:
                result = process(package, expected, release_dir, release_script)
                failed = failed or result is False
        if once:
            return int(failed)
        previous = observed
        if not stopping:
            time.sleep(POLL_SECONDS)
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--once", action="store_true", help="处理已上传完毕的包，然后退出")
    args = parser.parse_args()
    os.umask(0o022)
    release_dir = Path(os.environ.get("EQUINE_RELEASE_DIR") or "/opt/grassland-equine").resolve()
    release_script = Path(__file__).resolve().with_name("release.sh")
    if not release_script.is_file() or not release_script.with_name("compose.yaml").is_file():
        parser.exit(1, "请将 deploy-package.py、release.sh 和部署目录的 compose.yaml 安装在一起。\n")
    try:
        for name in ("incoming", "processed", "failed"):
            (release_dir / name).mkdir(parents=True, exist_ok=True)
        with (release_dir / "upload.lock").open("a") as lock:
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                parser.exit(1, "已有上传部署进程在运行。\n")
            return watch(release_dir, release_script, args.once)
    except OSError as error:
        parser.exit(1, f"上传部署无法运行：{error}\n")


if __name__ == "__main__":
    raise SystemExit(main())
