# 专升本知识点背诵

这是按你发来的资料整理的重庆专升本知识点小程序，包含计算机基础和大学英语知识卡、理解方法、填空自测与间隔复习。

## 云同步首次设置

1. 打开 Supabase 项目的 SQL Editor。
2. 复制并执行 `supabase-setup.sql` 的全部内容。
3. 把本文件夹内容上传到 GitHub 仓库，并开启 GitHub Pages。
4. 用网页中的“云同步”填写公开编号、编辑密码和 GitHub Pages 网页地址。
5. 点“保存并开启同步”。以后收藏、背诵和复习后会自动同步。

公开链接使用 `?public=公开编号`，只能查看；协作链接使用 `?edit=公开编号`，输入编辑密码后可以修改同一份云档。

## iPhone 添加到主屏幕

用 Safari 打开 GitHub Pages 的 HTTPS 地址，点“分享”，再点“添加到主屏幕”。安装后本机数据和离线缓存仍然可用；需要云同步时才需要网络。

## 主要文件

- `index.html`：GitHub Pages 与电脑网页版入口
- `专升本知识点背诵_手机版.html`：单文件版
- `supabase-setup.sql`：云端数据表、RLS 和 RPC 初始化脚本
- `manifest.webmanifest` / `sw.js`：iPhone 主屏幕安装和离线缓存
- `计算机第1章背诵卡.json`：知识点数据备份
