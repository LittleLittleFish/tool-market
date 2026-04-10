# Geom Shop — 多卖家网盘交付平台（Nuxt + SQLite）

卖家上架工具/教程元数据；成交后向买家展示**网盘链接与提取码**（服务端加密存储）。支付层含 **Mock** 与微信/支付宝占位实现，配置商户号后可对接。

## 环境变量

复制 [`.env.example`](.env.example) 为 `.env`，至少设置 `APP_CIPHER_SECRET` 与 `NUXT_SESSION_SECRET`（生产环境勿使用默认值）。

## 开发

```bash
npm install
npm run dev
```

首次空库会自动种子：管理员 `admin@demo.local` / `demo123`，以及平台示例商品与年度会员计划。数据库文件默认 [`data/app.db`](data/app.db)。

## 主要流程

1. 注册/登录  
2. 管理员在 `/admin/sellers` 审核卖家  
3. 卖家在 `/seller/products` 上架（填写网盘信息）  
4. 买家购买 → `/checkout/:orderId` → Mock 支付完成  
5. `/account/entitlements` 查看解密后的链接与提取码  

## 生产注意

- 使用 HTTPS 与强随机密钥；定期备份 SQLite 文件。  
- 微信/支付宝需企业主体与进件后，再实现 `server/payments/wechat.ts` / `alipay.ts` 中的统一下单与异步通知验签。  
