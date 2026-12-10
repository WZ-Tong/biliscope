# BiliScope 隐私政策 / Privacy Policy

本扩展（BiliScope 0.7 维护版）仅用于增强 bilibili.com 网页的浏览体验。

## 数据存储

- 备注、标签、标签颜色与功能开关仅保存在浏览器本地（`chrome.storage`），不会上传到任何服务器。
- 卸载扩展即清除上述本地数据。

## 网络请求

- 扩展仅访问 `*.bilibili.com` 的官方接口，使用用户本人的登录会话，获取的数据仅用于在本地页面展示（用户卡片、词云、AI 总结等）。
- 扩展不向任何第三方发送数据，不包含分析、统计或追踪代码，也不加载远程代码。

## 页面内指纹参数

- 空间接口所需的 dm 指纹参数由 bilibili 页面自身的 SDK 生成，扩展仅随发往 bilibili 的请求原样携带，不存储、不外传。

## 广告卡片遮罩

- 首页广告卡片的识别与遮罩完全在本地进行，不收集、不上报任何数据。

## 联系方式

- 问题反馈：https://github.com/WZ-Tong/biliscope/issues

---

This extension (BiliScope 0.7 maintenance build) enhances the browsing experience on bilibili.com.

- Notes, tags and options are stored locally via `chrome.storage` and never uploaded.
- The extension only calls official `*.bilibili.com` APIs with the user's own session; no data is sent to third parties and no analytics, tracking or remote code is used.
- The dm fingerprint params are produced by the site's own SDK and only forwarded to bilibili requests as-is.
- Homepage ad masking is local-only and collects nothing.
- Contact: https://github.com/WZ-Tong/biliscope/issues
