#!/usr/bin/env python3
"""将《雄安之下》的静态网页和短片打包为单个离线 HTML 文件。

用法：python3 build.py <含 index.html 的目录> <新文件.html>
仅使用 Python 3 标准库。输入应为你信任的本项目网页源码。
"""
import argparse
import base64
import json
from pathlib import Path
import re
import tempfile


# Decode once, only on the first request to play. Keep the same seekable Blob
# through subsequent chapter changes and dialog open/close cycles.
MOVIE = """
function attachOfflineMovie() {
  const payload = document.getElementById('offline-mp4');
  if (!payload) return;
  const text = payload.textContent;
  const pieces = [];
  for (let i = 0; i < text.length; i += 65536) {
    const raw = atob(text.slice(i, i + 65536));
    const piece = new Uint8Array(raw.length);
    for (let j = 0; j < piece.length; j++) piece[j] = raw.charCodeAt(j);
    pieces.push(piece);
  }
  const film = new Blob(pieces, {type: 'video/mp4'});
  video.src = URL.createObjectURL(film);
  payload.remove();
}
"""


def once(text, before, after):
    if text.count(before) != 1:
        raise ValueError(f"网页结构有变，请检查打包规则 {before!r}")
    return text.replace(before, after, 1)


def pack(source, output):
    if output.suffix.lower() not in ('.html', '.htm'):
        raise ValueError("输出文件请使用 .html 后缀")
    if output.resolve() == (source / 'index.html').resolve():
        raise ValueError("请另存新文件，保留源目录的 index.html")

    def asset(name):
        path = (source / name).resolve()
        path.relative_to(source.resolve())
        if not path.is_file() or not path.stat().st_size:
            raise ValueError(f"文件不存在或为空 {name}")
        return path

    def image(name):
        file = asset(name)
        mime = {'.jpg': 'image/jpeg', '.svg': 'image/svg+xml'}[file.suffix]
        return 'data:' + mime + ';base64,' + base64.b64encode(file.read_bytes()).decode('ascii')

    html, css, js = [asset(name).read_text(encoding='utf-8')
                     for name in ('index.html', 'atlas.css', 'atlas.js')]
    video = asset('media/beneath.mp4')
    # Avoid duplicating the large street and tunnel panoramas in preload tags.
    html = re.sub(r'<link rel="preload" href="media/[^"]+?" as="image">\s*', '', html)
    html = re.sub(r'<noscript>.*?</noscript>',
                  '<noscript>请使用启用 JavaScript 的浏览器打开本文件，查看影片与互动讲解。</noscript>',
                  html, flags=re.S)
    html = once(html, ' src="media/beneath.mp4"', '')
    html = html.replace('短片暂时无法加载。请检查网络或打开下载的完整文件。',
                        '请确认文件已完整下载，并使用支持 MP4 的浏览器打开。')
    html = html.replace('点选章节跳转，查看讲解时影片会暂停。',
                        '短片已内置。点选章节跳转，查看讲解时影片会暂停。')
    html = html.replace('mark.svg', image('mark.svg'))
    for name in ['upper', 'lower', 'poster', 'robot']:
        path = 'media/' + name + '.jpg'
        html = once(html, path, image(path))

    css = re.sub(r"""url\(['"]?media/soil\.jpg['"]?\)""", 'var(--packed-soil)', css)
    css = ':root{--packed-soil:url("' + image('media/soil.jpg') + '")}\n' + css
    html = once(html, '<link rel="stylesheet" href="atlas.css">', '<style>' + css + '</style>')

    # The lesson banners are inserted by openPlace() rather than index.html.
    photos = {name: image('media/' + name + '.jpg')
              for name in ['towers', 'section', 'water', 'electric', 'heat']}
    js = once(js, "media/'+key+'.jpg", "'+offlinePhotos[key]+'")
    js = once(js, 'function screen(time){',
              'function screen(time){\n attachOfflineMovie();')
    js = js.replace('点击下列条目可在新窗口读原文。', '联网后，点击下列条目可在新窗口读原文。')
    js = js.replace('查阅原文（', '联网查阅原文（')
    js += '\nconst offlinePhotos = ' + json.dumps(photos, separators=(',', ':')) + ';\n'
    js += 'offlinePhotos.robot = document.querySelector(".lens img").src;\n' + MOVIE
    if 'media/' in html + js or 'media/' in css:
        raise ValueError('发现未内嵌的媒体引用，请检查网页结构')
    tag = '<script src="atlas.js"></script>'
    if html.count(tag) != 1 or '</script' in js.lower() or '</style' in css.lower():
        raise ValueError("无法安全地嵌入脚本或样式")
    start, tail = html.split(tag)
    output.parent.mkdir(parents=True, exist_ok=True)
    # Use chunks divisible by three to avoid intermediate Base64 padding.
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        draft = Path(tmp) / 'page.html'
        with draft.open('wb') as out, video.open('rb') as src:
            out.write(start.encode('utf-8'))
            out.write(b'<script id="offline-mp4" type="application/octet-stream">')
            for block in iter(lambda: src.read(3 * 65536), b''):
                out.write(base64.b64encode(block))
            out.write(b'</script>\n<script>')
            out.write(js.encode('utf-8'))
            out.write(('</script>' + tail).encode('utf-8'))
        draft.replace(output)
    print(f'{output.name}  {output.stat().st_size / 1048576:.2f} MiB')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='静态网页目录')
    parser.add_argument('output', type=Path, help='输出的单文件 HTML')
    args = parser.parse_args()
    try:
        pack(args.source, args.output)
    except (ValueError, OSError) as error:
        parser.error(str(error))
