# -*- coding: utf-8 -*-
"""
把《项目讲解与知识手册.md》转换成手机友好的阅读文件：

  1. 在线商城项目-手机阅读版.html   单文件、自适应屏幕、支持深色模式与字号调节
  2. 在线商城项目讲解.epub          EPUB 3 电子书，可用微信读书 / 苹果图书 / 静读天下等打开

依赖：Python 3 + markdown-it-py（均已具备），其余全用标准库，不联网。
用法：python scripts/md2phone.py
"""

import os
import re
import html as htmllib
import zipfile
import uuid
from datetime import datetime, timezone

from markdown_it import MarkdownIt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "项目讲解与知识手册.md")
HTML_OUT = os.path.join(ROOT, "在线商城项目-手机阅读版.html")
EPUB_OUT = os.path.join(ROOT, "在线商城项目讲解.epub")
BOOK_TITLE = "在线商城项目 · 从零读懂 + 配套知识手册"

# ----------------------------------------------------------------------------
# 1. Markdown -> HTML
# ----------------------------------------------------------------------------

def build_markdown() -> MarkdownIt:
    md = MarkdownIt("commonmark")
    md.enable("table")
    md.enable("strikethrough")
    return md


def slugify(text: str) -> str:
    """按 GitHub 风格生成锚点，保证与原文档目录里的链接一致。"""
    t = re.sub(r"<[^>]+>", "", text)
    t = htmllib.unescape(t).strip().lower()
    t = re.sub(r"[^\w\s\u4e00-\u9fff-]", "", t)
    t = re.sub(r"\s+", "-", t)
    return t or "section"


def add_heading_ids(html: str) -> str:
    used = {}

    def repl(m):
        level, inner = m.group(1), m.group(2)
        base = slugify(inner)
        n = used.get(base, 0)
        used[base] = n + 1
        hid = base if n == 0 else f"{base}-{n}"
        return f'<h{level} id="{hid}">{inner}</h{level}>'

    return re.sub(r"<h([1-6])>(.*?)</h\1>", repl, html, flags=re.S)


def wrap_tables(html: str) -> str:
    """给表格套一层可横向滚动的容器，手机上不会把页面撑破。"""
    return html.replace("<table>", '<div class="tw"><table>').replace("</table>", "</table></div>")


def extract_toc(html: str):
    """返回 [(anchor, 纯文本标题)]，只取 h2。"""
    items = []
    for m in re.finditer(r'<h2 id="([^"]+)">(.*?)</h2>', html, flags=re.S):
        text = re.sub(r"<[^>]+>", "", m.group(2))
        items.append((m.group(1), htmllib.unescape(text).strip()))
    return items


def extract_title(html_doc: str) -> str:
    m = re.search(r"<h1[^>]*>(.*?)</h1>", html_doc, flags=re.S)
    if not m:
        return BOOK_TITLE
    return htmllib.unescape(re.sub(r"<[^>]+>", "", m.group(1))).strip()


def make_toc_markup(items) -> str:
    lis = "\n".join(f'<li><a href="#{a}">{t}</a></li>' for a, t in items)
    return (
        '<details class="toc" id="toc" open>'
        "<summary>📖 目录（点一下展开 / 收起）</summary>"
        f'<ol class="toc-list">{lis}</ol>'
        "</details>"
    )


# ----------------------------------------------------------------------------
# 2. 手机版 HTML
# ----------------------------------------------------------------------------

MOBILE_CSS = """
:root{
  --fs:16px;
  --bg:#ffffff; --fg:#1f2430; --muted:#5f6875; --acc:#d2542c;
  --card:#f6f7f9; --bd:#e3e6ec; --code:#f3f4f7; --shadow:0 1px 3px rgba(16,24,40,.08);
}
@media (prefers-color-scheme: dark){
  :root{
    --bg:#14161b; --fg:#e7e9ef; --muted:#9aa3b2; --acc:#ff8158;
    --card:#1c1f26; --bd:#2b303a; --code:#1a1d24; --shadow:none;
  }
}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{
  margin:0;padding:0 16px 104px;background:var(--bg);color:var(--fg);
  font-size:var(--fs);line-height:1.78;
  font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","HarmonyOS Sans SC",
    "Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
  overflow-wrap:anywhere;word-break:break-word;
}
main{max-width:840px;margin:0 auto}
h1{font-size:1.55em;line-height:1.35;margin:28px 0 6px;padding-bottom:6px}
h2{font-size:1.26em;line-height:1.4;margin:44px 0 14px;padding-top:14px;
   border-top:2px solid var(--bd);color:var(--acc);scroll-margin-top:16px}
h3{font-size:1.1em;margin:30px 0 8px;scroll-margin-top:16px}
h4{font-size:1em;margin:22px 0 6px;color:var(--muted)}
h1,h2,h3,h4,summary{font-weight:700}
p{margin:10px 0}
ul,ol{padding-left:1.4em;margin:10px 0}
li{margin:5px 0}
a{color:var(--acc);text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--acc) 35%,transparent)}
a:active{opacity:.6}
code{background:var(--code);padding:.13em .34em;border-radius:5px;font-size:.87em;
  font-family:ui-monospace,SFMono-Regular,Consolas,"Courier New",monospace}
pre{background:var(--code);border:1px solid var(--bd);border-radius:12px;
  padding:12px 14px;overflow-x:auto;margin:14px 0;font-size:13px;line-height:1.62;
  -webkit-overflow-scrolling:touch}
pre code{background:none;padding:0;font-size:13px}
blockquote{margin:14px 0;padding:2px 0 2px 12px;border-left:3px solid var(--acc);
  color:var(--muted);background:transparent}
hr{border:0;border-top:1px solid var(--bd);margin:26px 0}
img{max-width:100%;height:auto;border-radius:10px}
.tw{overflow-x:auto;margin:14px 0;border:1px solid var(--bd);border-radius:12px;
  -webkit-overflow-scrolling:touch}
table{border-collapse:collapse;width:100%;font-size:.88em;min-width:340px}
th,td{border:1px solid var(--bd);padding:8px 10px;text-align:left;vertical-align:top}
th{background:var(--card);font-weight:700;white-space:nowrap}
td{white-space:normal}
details.toc{background:var(--card);border:1px solid var(--bd);border-radius:12px;
  padding:12px 14px;margin:16px 0}
details.toc summary{cursor:pointer;font-size:1.02em;list-style:none}
details.toc summary::-webkit-details-marker{display:none}
details.toc summary::before{content:"▸ ";color:var(--acc)}
details.toc[open] summary::before{content:"▾ "}
ol.toc-list{margin:10px 0 0;padding-left:1.3em;font-size:.95em}
ol.toc-list li{margin:7px 0}
.bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;
  align-items:center;padding:9px 12px calc(9px + env(safe-area-inset-bottom));
  background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);
  border-top:1px solid var(--bd)}
.bar button,.bar a{font:inherit;font-size:14px;line-height:1;padding:9px 13px;border-radius:999px;
  border:1px solid var(--bd);background:var(--card);color:var(--fg);cursor:pointer;
  text-decoration:none;min-width:44px}
.bar button:active,.bar a:active{background:var(--acc);color:#fff;border-color:var(--acc)}
.foot{margin:40px 0 0;color:var(--muted);font-size:.85em;text-align:center}
"""

MOBILE_JS = """
(function(){
  var root=document.documentElement, KEY='mall-doc-fs', sizes=[14,16,18,20,22], idx=1;
  try{ var s=parseInt(localStorage.getItem(KEY)||'1',10); if(!isNaN(s)&&s>=0&&s<sizes.length) idx=s; }catch(e){}
  function apply(){ root.style.setProperty('--fs', sizes[idx]+'px'); }
  apply();
  function bind(id,fn){ var el=document.getElementById(id); if(el) el.addEventListener('click',fn); }
  bind('fs-minus',function(){ if(idx>0){idx--;apply();save();} });
  bind('fs-plus', function(){ if(idx<sizes.length-1){idx++;apply();save();} });
  bind('go-top',  function(){ window.scrollTo({top:0,behavior:'smooth'}); });
  bind('go-toc',  function(){ var t=document.getElementById('toc'); if(t){t.open=true;
      t.scrollIntoView({behavior:'smooth'});} });
  function save(){ try{ localStorage.setItem(KEY,String(idx)); }catch(e){} }
})();
"""

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#14161b" />
<meta name="description" content="{title}" />
<title>{title}</title>
<style>{css}</style>
</head>
<body>
<main>
{body}
<p class="foot">— 全文完 · 生成于 {date} —</p>
</main>
<nav class="bar">
  <button id="fs-minus" title="缩小字号">A-</button>
  <button id="fs-plus" title="放大字号">A+</button>
  <button id="go-toc">目录</button>
  <button id="go-top">顶部</button>
</nav>
<script>{js}</script>
</body>
</html>
"""


# ----------------------------------------------------------------------------
# 3. EPUB
# ----------------------------------------------------------------------------

EPUB_CSS = """
html,body{margin:0;padding:0}
body{font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;
  line-height:1.75;color:#1f2430;padding:0 .2em}
h1{font-size:1.5em;line-height:1.35;margin:1em 0 .4em}
h2{font-size:1.25em;margin:1.6em 0 .5em;padding-top:.5em;border-top:2px solid #e3e6ec;color:#c94f28}
h3{font-size:1.1em;margin:1.3em 0 .4em}
h4{font-size:1em;margin:1em 0 .3em;color:#5f6875}
p{margin:.6em 0}
ul,ol{padding-left:1.4em;margin:.6em 0}
li{margin:.25em 0}
code{background:#f3f4f7;padding:.13em .34em;border-radius:4px;font-size:.87em;
  font-family:monospace}
pre{background:#f3f4f7;border:1px solid #e3e6ec;border-radius:8px;padding:.7em .8em;
  overflow-x:auto;font-size:.8em;line-height:1.6}
pre code{background:none;padding:0}
blockquote{margin:.8em 0;padding:.1em 0 .1em .8em;border-left:3px solid #c94f28;color:#5f6875}
table{border-collapse:collapse;width:100%;font-size:.82em;margin:.8em 0}
th,td{border:1px solid #e3e6ec;padding:.4em .5em;text-align:left;vertical-align:top}
th{background:#f6f7f9}
hr{border:0;border-top:1px solid #e3e6ec;margin:1.4em 0}
a{color:#c94f28}
"""

VOID_FIX = re.compile(r"<(hr|br|img|col|input|meta|link|source|area|base|embed|param|track|wbr)((?:\s[^>]*?)?)(?<!/)>")


def to_xhtml(fragment: str) -> str:
    """把 markdown-it 产出的 HTML 片段修成 XHTML 合法（自闭合空元素）。"""
    return VOID_FIX.sub(lambda m: f"<{m.group(1)}{m.group(2)}/>", fragment)


def xhtml_page(title: str, body: str) -> str:
    return (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<!DOCTYPE html>\n'
        '<html xmlns="http://www.w3.org/1999/xhtml" '
        'xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="zh-CN" lang="zh-CN">\n'
        "<head><meta charset=\"utf-8\"/><title>"
        + htmllib.escape(title)
        + '</title><link rel="stylesheet" type="text/css" href="style.css"/></head>\n'
        "<body>\n" + body + "\n</body>\n</html>\n"
    )


def split_chapters(html: str):
    """按 h2 切章，返回 [(标题, 内部 HTML)]。"""
    idxs = [m.start() for m in re.finditer(r"<h2 ", html)]
    if not idxs:
        return [(BOOK_TITLE, html)]
    chapters = []
    head = html[: idxs[0]].strip()
    if head:
        chapters.append(("目录与说明", head))
    idxs.append(len(html))
    for i in range(len(idxs) - 1):
        chunk = html[idxs[i] : idxs[i + 1]].strip()
        m = re.search(r"<h2[^>]*>(.*?)</h2>", chunk, flags=re.S)
        title = htmllib.unescape(re.sub(r"<[^>]+>", "", m.group(1))).strip() if m else f"第 {i} 章"
        chapters.append((title, chunk))
    return chapters


def build_epub(chapters, title: str, out_path: str):
    book_id = "urn:uuid:" + str(uuid.uuid5(uuid.NAMESPACE_URL, title))
    modified = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    files = {("OEBPS/chap%02d.xhtml" % (i + 1)): xhtml_page(t, to_xhtml(b))
             for i, (t, b) in enumerate(chapters)}

    nav_items = "\n".join(
        f'      <li><a href="chap{i + 1:02d}.xhtml">{htmllib.escape(t)}</a></li>'
        for i, (t, _) in enumerate(chapters)
    )
    nav = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<!DOCTYPE html>\n'
        '<html xmlns="http://www.w3.org/1999/xhtml" '
        'xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="zh-CN" lang="zh-CN">\n'
        '<head><meta charset="utf-8"/><title>目录</title>'
        '<link rel="stylesheet" type="text/css" href="style.css"/></head>\n'
        '<body><nav epub:type="toc" id="toc"><h1>目录</h1><ol>\n'
        + nav_items
        + "\n</ol></nav></body></html>\n"
    )

    ncx_items = "\n".join(
        f'    <navPoint id="np{i + 1}" playOrder="{i + 1}">'
        f"<navLabel><text>{htmllib.escape(t)}</text></navLabel>"
        f'<content src="chap{i + 1:02d}.xhtml"/></navPoint>'
        for i, (t, _) in enumerate(chapters)
    )
    ncx = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">\n'
        f'  <head><meta name="dtb:uid" content="{book_id}"/>'
        '<meta name="dtb:depth" content="1"/></head>\n'
        f"  <docTitle><text>{htmllib.escape(title)}</text></docTitle>\n"
        "  <navMap>\n" + ncx_items + "\n  </navMap>\n</ncx>\n"
    )

    manifest = "\n".join(
        f'    <item id="c{i + 1}" href="chap{i + 1:02d}.xhtml" media-type="application/xhtml+xml"/>'
        for i in range(len(chapters))
    )
    spine = "\n".join(f'    <itemref idref="c{i + 1}"/>' for i in range(len(chapters)))

    opf = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<package xmlns="http://www.idpf.org/2007/opf" version="3.0" '
        'unique-identifier="bookid" xml:lang="zh-CN">\n'
        '  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">\n'
        f'    <dc:identifier id="bookid">{book_id}</dc:identifier>\n'
        f"    <dc:title>{htmllib.escape(title)}</dc:title>\n"
        "    <dc:language>zh-CN</dc:language>\n"
        "    <dc:creator>项目文档</dc:creator>\n"
        f'    <meta property="dcterms:modified">{modified}</meta>\n'
        "  </metadata>\n"
        "  <manifest>\n"
        '    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>\n'
        '    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>\n'
        '    <item id="css" href="style.css" media-type="text/css"/>\n'
        f"{manifest}\n"
        "  </manifest>\n"
        f'  <spine toc="ncx">\n    <itemref idref="nav"/>\n{spine}\n  </spine>\n'
        "</package>\n"
    )

    container = (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<container version="1.0" '
        'xmlns="urn:oasis:names:tc:opendocument:xmlns:container">\n'
        '  <rootfiles><rootfile full-path="OEBPS/content.opf" '
        'media-type="application/oebps-package+xml"/></rootfiles>\n'
        "</container>\n"
    )

    if os.path.exists(out_path):
        os.remove(out_path)
    with zipfile.ZipFile(out_path, "w") as z:
        # mimetype 必须是第一个条目且不压缩
        z.writestr(zipfile.ZipInfo("mimetype"), "application/epub+zip", zipfile.ZIP_STORED)
        z.writestr("META-INF/container.xml", container, zipfile.ZIP_DEFLATED)
        z.writestr("OEBPS/content.opf", opf, zipfile.ZIP_DEFLATED)
        z.writestr("OEBPS/nav.xhtml", nav, zipfile.ZIP_DEFLATED)
        z.writestr("OEBPS/toc.ncx", ncx, zipfile.ZIP_DEFLATED)
        z.writestr("OEBPS/style.css", EPUB_CSS, zipfile.ZIP_DEFLATED)
        for name, content in files.items():
            z.writestr(name, content, zipfile.ZIP_DEFLATED)
    return len(chapters)


# ----------------------------------------------------------------------------
# main
# ----------------------------------------------------------------------------

def main():
    with open(SRC, encoding="utf-8") as f:
        src = f.read()

    md = build_markdown()
    body = add_heading_ids(md.render(src))
    body = wrap_tables(body)
    title = extract_title(body)

    # 先把原文档里那一节手写的「目录」摘掉（占位），再用真实标题重新生成可折叠目录，
    # 否则那条「目录」标题自己也会被当成一章，产生失效锚点。
    placeholder = "\x00TOC_PLACEHOLDER\x00"
    body, n = re.subn(
        r"<h2[^>]*>\s*目录\s*</h2>\s*<ul>.*?</ul>", placeholder, body, count=1, flags=re.S
    )
    toc_items = extract_toc(body)
    nav_markup = make_toc_markup(toc_items)
    body = body.replace(placeholder, nav_markup) if n else nav_markup + body

    doc = HTML_TEMPLATE.format(
        title=htmllib.escape(title),
        css=MOBILE_CSS,
        js=MOBILE_JS,
        body=body,
        date=datetime.now().strftime("%Y-%m-%d"),
    )
    with open(HTML_OUT, "w", encoding="utf-8") as f:
        f.write(doc)

    # EPUB：去掉原目录节（阅读器自带目录），按 h2 切章
    epub_body = re.sub(r"<h2[^>]*>\s*目录\s*</h2>\s*<ul>.*?</ul>", "", body, count=1, flags=re.S)
    epub_body = re.sub(r'<details class="toc".*?</details>', "", epub_body, flags=re.S)
    chapters = split_chapters(epub_body)
    n_ch = build_epub(chapters, title, EPUB_OUT)

    print("HTML  ->", HTML_OUT, f"({os.path.getsize(HTML_OUT) / 1024:.0f} KB)")
    print("EPUB  ->", EPUB_OUT, f"({os.path.getsize(EPUB_OUT) / 1024:.0f} KB, {n_ch} 章)")
    print("章节：")
    for i, (t, _) in enumerate(chapters, 1):
        print(f"  {i:02d}. {t}")


if __name__ == "__main__":
    main()
