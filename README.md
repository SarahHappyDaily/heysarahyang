# heysarahyang

Sarah Yang 的个人网站源码（域名 heysarahyang.com，尚未部署）。纯静态 HTML/JS，零依赖。

## 版本
- **`v6/` 最新版**（2026-11-15）：Supply Chain 岛 + AI 岛 + Home，点建筑开中间窗口。接手先读 `v6/DESIGN.md`
- `v5/` `v4/` `v3/` `v2/` `index.html`(v1)：旧版，保留做参考

## 在另一台电脑上用
```bash
git clone https://github.com/SarahHappyDaily/heysarahyang.git   # 公开仓库，不用登录也能下载
cd heysarahyang
python3 -m http.server 8797
```
浏览器打开 http://localhost:8797/v6/

改完后：
```bash
git add -A && git commit -m "说明改了什么" && git push
```
换回这台电脑先 `git pull`。

## 注意
- `v6/tools/shot.cjs` 截图脚本里的 playwright 路径写的是原 Mac 的路径，别的电脑要改成本机装的 playwright
- 改内容前对照 career facts 的禁用清单：不放内部细节、内部影片截图、同事名
- `media/fc-*.jpg` 施工照片 Sarah 2026-12-05 已确认可公开
