# 汇文明朝体 / Huiwen Mincho

- 来源：项目方提供（原始文件 `汇文明朝体.otf`，内部 family name 为 `Huiwen-mincho`）。
- 完整字体：`Huiwen-mincho.otf`（14,051 个字形，23MB），保留用于重新生成子集与字体溯源。
- 上线字体：`src/assets/fonts/huiwen-mincho.woff`（803KB，WOFF）。子集覆盖四个站点当前文案（良渚灵韵主站、陶袋足鬶、嵌玉漆杯、鱼鳍形足陶鼎）中的 1,133 个汉字、ASCII 与常用标点；新增一级标题或引言如出现子集外汉字，会自动回退到思源宋体，不影响阅读。
- 字体用途：一级栏目标题、文化故事引言、印章与信笺品牌引文（Regular 400）。
- 授权：以项目方与字体权利人的约定为准；本目录不替代授权文件。

## 重新生成子集

```bash
python3 -m pip install fonttools
python3 -m fontTools.subset Huiwen-mincho.otf \
  --text-file=/path/to/characters.txt \
  --flavor=woff \
  --name-IDs='*' --name-languages='*' \
  --output-file=../../src/assets/fonts/huiwen-mincho.woff
```

`characters.txt` 至少应覆盖 `src/` 与 `index.html` 中的当前中文文案、ASCII 与标点；生成后在本站的 `src/assets/fonts/` 中替换并重新构建。当前主站（玉琮）与陶袋足鬶站仍使用早前覆盖两站文案的 1,017 字子集；嵌玉漆杯站使用覆盖三站文案的 1,111 字子集；本站使用覆盖四站文案的 1,133 字子集。如新增内容包含生僻字，可用同一流程同步更新。
