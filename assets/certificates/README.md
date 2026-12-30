# 证书图片批量接入

证书图集是数据驱动的：`assets/certificates/certificates.js` 是证书清单，页面会自动生成缩略图、分类筛选、首批 8 张 +「显示全部」以及灯箱。当前已导入 19 张，清单对应的元数据保留在 `import-metadata.csv`。

## 最省事的做法

把 **20 多张证书图片放在同一个文件夹**（`.jpg` / `.jpeg` / `.png` / `.webp`，可以按子文件夹分类），然后运行：

```bash
cd /Users/dora/Documents/deepseek-harness/default-workspace/duoting-portfolio
python3 scripts/import_certificates.py "/你的/证书文件夹"
```

也可以直接传一个 `.zip` 压缩包：

```bash
python3 scripts/import_certificates.py "/你的/证书.zip"
```

运行后会：

- 把图片逐张修正方向、去掉 EXIF、长边缩至 1600px 并转成适合网页的 JPEG
- 生成 `cert-001-…….jpg` 一类的文件名
- 自动重写 `certificates.js`
- 清理上一次导入清单中不再使用的证书图
- 页面上自动出现「证书档案」图集，不需要再改 HTML

> 每次运行都会用本次 source 的图片重写证书清单；补证书时请把新旧图片放在同一个目录里一起运行，否则旧证书会从清单中消失。

> 批量脚本依赖 Pillow。当前环境可用 DSH 自带 Python 运行：
>
> ```bash
> /Users/dora/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/bin/python3 scripts/import_certificates.py "/你的/证书文件夹"
> ```

## 证书标题、年份和分类

不写元数据也可以：图片文件名会作为证书标题，上级文件夹名会作为分类；没有分类时默认「荣誉证书」。

想显示更准确的名称、年份和分类，在图片文件夹根目录放一个 `certificates.csv`（可参考 `scripts/certificates.csv.example`）：

```csv
file,title,category,year,issuer,description
国家励志奖学金.jpg,国家励志奖学金,奖学金,2024,,本科阶段
统计建模省三.jpg,全国大学生统计建模大赛省级三等奖,学科竞赛,2024,,统计建模
```

- `file`：图片文件名，或相对 CSV 的路径（子文件夹也可以）
- `title`：卡片与灯箱标题
- `category`：分类筛选按钮
- `year`、`issuer`、`description`：会进入卡片信息和灯箱说明
- CSV 行的顺序就是图集顺序；未写进 CSV 的图片排在后面

## 自动图集行为

- 首次只显示前 8 张，点击「显示全部 N 张」后展开全部
- 顶部分类按钮自动按 `category` 生成；每类按钮带数量
- 灯箱自动只切换当前筛选后可见的证书
- 页面刷新后仍然生效，因为清单已写进 `certificates.js`
- `scripts/import_certificates.py` 是唯一需要运行的命令
