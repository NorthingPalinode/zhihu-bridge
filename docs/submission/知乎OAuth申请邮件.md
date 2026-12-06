# 知乎 OAuth 申请邮件（填好 4 处【】后发送）

- **收件人**：openplatform@zhihu.com
- **主题**：Zhihu Bridge（知乎黑客松 S3 参赛作品）申请接入知乎 OAuth 服务
- **附件**：应用图标，分辨率不低于 256×256。可以直接用 `app/web/public/assets/zhihu-bridge-mark.svg` 导出为 512×512 的 PNG。

---

您好！

我们是知乎黑客松 S3「湾区共创季」AI × 出海赛道的参赛团队，作品名为 Zhihu Bridge。现申请接入知乎 OAuth 第三方登录，用于让用户以知乎身份登录，并把出海复盘草稿整理后回流到知乎。草稿只生成，由用户本人确认后再发布，不会自动发帖。

1. **应用名称**：Zhihu Bridge · 知乎跨文化转译工作台
2. **应用简介**：帮助中国短剧和科技产品出海的 AI 工作台。系统逐句找出直译会被海外观众误读、或会触犯当地法规的台词和文案，每一处判断都附知乎原帖依据，最后交付双语字幕和英文海报，并可把复盘整理成知乎回答草稿。
3. **应用图标**：见附件。
4. **授权回调地址（redirect_uri）**：【https://你的域名/api/auth/zhihu/callback】
5. **申请人姓名**：【姓名】
6. **申请人手机号**：【手机号】
7. **申请人知乎个人主页**：【https://www.zhihu.com/people/xxx】
8. **申请的用户权限**：C. 公开内容（个人创作内容、关注用户列表、公开收藏夹）。我们只读取公开信息，不申请邮箱和手机号。

谢谢！

---

## 拿到 app_id / app_key 之后

在部署平台上配置以下环境变量，然后重启服务。首页右上角和工作台侧栏会自动出现「使用知乎账号登录」按钮。

```
ZHIHU_OAUTH_APP_ID=…
ZHIHU_OAUTH_APP_KEY=…
ZHIHU_OAUTH_REDIRECT_URI=https://你的域名/api/auth/zhihu/callback
SESSION_SECRET=一段随机字符串
```
