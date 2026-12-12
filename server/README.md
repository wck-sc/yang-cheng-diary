# 羊橙日记后端

该服务负责真实短信验证码、手机号账号、情侣邀请码、双人空间同步和媒体上传。

## 必需环境变量

复制 `.env.example` 中的变量到部署平台：

- `PUBLIC_BASE_URL`：后端公开访问地址
- `CORS_ORIGIN`：`https://wck-sc.github.io`
- `SMS_PROVIDER`：`aliyun` 或 `twilio`
- `SMS_CODE_SECRET`：用于短信验证码哈希的随机密钥
- 阿里云短信：`ALIYUN_ACCESS_KEY_ID`、`ALIYUN_ACCESS_KEY_SECRET`、`ALIYUN_SMS_SIGN_NAME`、`ALIYUN_SMS_TEMPLATE_CODE`
- Twilio Verify：`TWILIO_ACCOUNT_SID`、`TWILIO_AUTH_TOKEN`、`TWILIO_VERIFY_SERVICE_SID`

## SMS

推荐国内用户使用阿里云短信；也可以把 `SMS_PROVIDER` 设为 `twilio` 使用 Twilio
Verify。密钥只能配置到后端环境变量，不要写进前端或 GitHub 仓库。

## 部署要求

Node.js 24+，并需要持久化磁盘。可选平台包括 Render、Railway、Fly.io 或自有服务器。
GitHub Pages 只能托管静态前端，不能发送短信或保存双人共享数据。
