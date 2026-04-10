# Tool Market Workspace

这是一个本地整合工作区，用来统一管理业务项目与参考源码。

当前约定：

- `geom-shop/` 是主项目，负责实际业务开发与运行
- `nuxt/` 是参考源码目录，用于查阅实现、对照能力或做本地实验
- 根目录作为统一工程入口，负责整体说明、Git 管理和远程仓库推送

## 目录结构

```text
tool-market/
├─ geom-shop/   # 主业务项目（Nuxt 应用）
├─ nuxt/        # Nuxt 参考源码
└─ README.md    # 当前工作区说明
```

## 主项目说明

`geom-shop` 是一个基于 Nuxt + SQLite 的多卖家数字商品交付平台，包含：

- 用户注册与登录
- 卖家申请与审核
- 商品上架与订单流转
- 支付占位能力（Mock / 微信 / 支付宝）
- 成交后网盘链接与提取码交付

更详细的业务说明见 `geom-shop/README.md`。

## 快速开始

主项目运行方式：

```bash
cd geom-shop
npm install
npm run dev
```

默认情况下，首次启动会在本地初始化示例数据。  
环境变量请参考 `geom-shop/.env.example`。

## 工作区使用方式

日常开发建议：

- 业务开发主要在 `geom-shop/`
- 查阅框架实现或做对照时使用 `nuxt/`
- 统一从根目录进行 Git 管理

如果后续你决定把两个目录完全作为同一份项目代码维护，可以继续在根目录保留单一仓库结构；如果 `nuxt` 只是参考源码，也可以随时将它移出当前工作区。

## Git 管理

当前推荐把根目录作为唯一仓库使用：

```bash
git status
git add .
git commit -m "Initial workspace setup"
```

关联远程仓库后推送：

```bash
git remote add origin <your-repo-url>
git push -u origin main
```

## 注意事项

- 不要提交真实 `.env`
- 不要提交 `node_modules`、`.nuxt`、`.output` 等构建产物
- 如果 `nuxt/` 里有你不打算长期维护的内容，建议仅作为参考目录使用
