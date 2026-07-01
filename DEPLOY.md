# 零号档案 - 部署指南

## 本地预览
```bash
python -m http.server 8080
# 访问 http://localhost:8080
```

## GitHub Pages 部署

### 步骤1：创建GitHub仓库
1. 访问 https://github.com/new
2. 仓库名称：`zero-files-game`（或其他名称）
3. 选择 "Public"

### 步骤2：推送代码
```bash
git remote add origin https://github.com/你的用户名/zero-files-game.git
git branch -M main
git push -u origin main
```

### 步骤3：启用GitHub Pages
1. 进入仓库 Settings → Pages
2. Source 选择 `main` 分支，`/root` 目录
3. 点击 Save
4. 等待几分钟，访问 `https://你的用户名.github.io/zero-files-game/`

## Netlify 部署（推荐）

1. 访问 https://app.netlify.com/
2. 点击 "New site from Git"
3. 选择 GitHub → 选择你的仓库
4. Build settings:
   - Build command: 留空
   - Publish directory: `/`
5. 点击 "Deploy site"
6. 部署完成后会获得一个 `.netlify.app` 域名

## Vercel 部署

1. 访问 https://vercel.com/
2. 点击 "New Project" → 导入GitHub仓库
3. 配置：
   - Framework: 选择 Other
   - Root Directory: `/`
4. 点击 "Deploy"

## 环境要求
- 纯静态HTML/JS项目，无需后端
- 建议使用现代浏览器（Chrome/Firefox/Safari/Edge）
- 需要支持 localStorage（用于存档系统）

## 注意事项
1. 游戏数据存储在浏览器 localStorage 中
2. 不同浏览器/设备之间存档不互通
3. 如需跨设备同步，需要后端支持（可选）
