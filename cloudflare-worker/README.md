# Cloudflare Free 后端

该 Worker 使用 Cloudflare 免费额度：

- Workers：手机号验证与情侣空间 API
- D1：账号、邀请码、共享数据
- KV：照片与视频
- 阿里云“短信认证”：真实短信验证码

## Cloudflare 中创建

1. 创建 D1 数据库 `yang-cheng-diary`。
2. 在 D1 的 SQL 控制台执行 `schema.sql`。
3. 创建 KV Namespace `yang-cheng-diary-media`。
4. 创建 Worker，并填入 D1/KV 绑定。
5. 把 `worker.js` 粘贴到 Worker 编辑器并部署。
6. 添加环境变量：
   - `ALIYUN_ACCESS_KEY_ID`（加密）
   - `ALIYUN_ACCESS_KEY_SECRET`（加密）
   - `CORS_ORIGIN=*`
   - `ALIYUN_SMS_SIGN_NAME=恒创联众`
   - `ALIYUN_SMS_TEMPLATE_CODE=100001`
   - `ALIYUN_SMS_TEMPLATE_PARAM={"code":"##code##","min":"5"}`
   - `ALIYUN_SMS_SCHEME_NAME=`（留空，使用默认方案）

Cloudflare Free 通常不需要绑定信用卡。配额详见 Cloudflare 控制台。
