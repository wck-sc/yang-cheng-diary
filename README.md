# 羊子和橙子的日记

这是「羊子和橙子的日记」的 GitHub Pages 发布目录。

- `/`：Android APK 与网页版的下载入口
- `/app/`：可直接在浏览器使用的网页版
- `/downloads/YangChengDiary-v2.2.3.apk`：Android 安装包
- `https://yang-cheng-diary-api.3119167874.workers.dev`：Cloudflare Worker 后端

## 当前版本

- Android 6.0+
- APK 版本：`2.2.3`
- SHA-256：`A967CBF6F2443C37AA82A5EB525D47D9EC35C5547A2733585EF51DB13AB012FE`

## 数据说明

当前版本使用 Cloudflare Workers 免费后端和 D1/KV 存储，支持阿里云真实短信验证码、
情侣邀请码和双人数据同步。D1 保存空间数据，KV 保存照片和视频。
