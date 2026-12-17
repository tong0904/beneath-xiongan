# 雄安之下

掀开雄安的路面，水、电和热从哪里经过？这张互动剖面把三座舱室放在一起，带你走进地下综合管廊。

**[在线体验《雄安之下》](https://tong0904.github.io/beneath-xiongan/)**　·　[下载离线体验包，约 23 MB](https://github.com/tong0904/beneath-xiongan/archive/refs/heads/offline.zip)　·　[单个 HTML 文件，约 30 MB](https://github.com/tong0904/beneath-xiongan/blob/offline/beneath-xiongan.html)　·　[资料与出处](SOURCES.md)

**[第二期《地下的星空》](https://tong0904.github.io/beneath-xiongan/stars-below/)**　·　[第二期互动网页源码](site/stars-below/)

在雄安容东的地下车库，北斗怎么帮你找到车？看一段 72 秒的有声短片，再试试两轮寻车挑战。

[![上方是三塔街景，下方可打开电力舱、水信舱、能源舱和巡检机器狗的讲解](preview.jpg)](https://tong0904.github.io/beneath-xiongan/)

## 离线体验

下载上方的离线体验包，解压后用浏览器打开里面唯一的文件 `beneath-xiongan.html`。也可以从单个 HTML 文件页面点击下载图标直接保存。插图、讲解、72 秒短片和音乐都在文件里。无需账号或安装程序，离线也能看。只有点进原始报道时需要联网。

如果手机自带的文件预览只显示静态画面，请尝试用浏览器打开，或将文件传到电脑上双击。

## 可以试试

- 点 **能源舱**，拖动温度滑杆，观察管道变长时波纹补偿器如何变化。
- 点 **机器狗巡检**，看看地下巡检需要发现什么问题。
- 点 **播放短片**，任选八个章节之一。点 **查看讲解** 时影片暂停，关掉讲解后继续播放。
- 点 **资料来源**，可对照 14 条资料，分清报道中的事实与画面中的演示。

这段三维动画把雄安多个片区的案例组合成一次地下游览。街道位置、管线布局、覆土厚度、机器狗外观和仪表读数为科普示意。视频配乐为原创器乐曲《小满街角》，环境音为拟音。

## 重新生成单文件

想查看或调整页面，可[下载完整项目 ZIP](https://github.com/tong0904/beneath-xiongan/archive/refs/heads/main.zip)，完整解压后打开 `site/index.html` 并保留旁边的文件和媒体目录。

互动页面使用 HTML、CSS 和 JavaScript。正文和章节在 `site/atlas.js`，样式在 `site/atlas.css`，插图和 720 × 1280 短片在 `site/media`。在项目目录用 Python 3 运行下方命令，无需安装额外依赖。

```sh
python3 build.py site beneath-xiongan.html
```

公开网站从 `gh-pages` 分支的根目录发布。修改 `main` 分支中的 `site/` 后，需将该目录下的内容同步到 `gh-pages` 才会更新网站。
