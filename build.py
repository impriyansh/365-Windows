# Joins the page, styles, script and fonts into one file that works on its own.
import base64, pathlib
here = pathlib.Path(__file__).parent
src = here / 'src'
font = lambda name, file, weights: ("@font-face{font-family:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"
    % (name, weights, base64.b64encode((src / 'fonts' / file).read_bytes()).decode()))
# The script is split into small files. They are joined in the order of their numbers, inside one block,
# so nothing leaks out of the page.
script = '{\n' + '\n'.join(f.read_text() for f in sorted((src / 'js').glob('*.js'))) + '}\n'
page = (src / 'page.html').read_text()
page = page.replace('/*FONTS*/', font('Signs', 'signs.woff2', '100 900') + '\n' + font('Text', 'text.woff2', '400 700'))
page = page.replace('/*CSS*/', (src / 'style.css').read_text()).replace('/*JS*/', script)
(here / 'index.html').write_text(page.replace('<!--HEAD-->\n', ''))
# The public website is the same page plus an app icon and the files that let phones install it.
site = here / 'site'
site.mkdir(exist_ok=True)
head = '''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="365 Windows">
<meta name="theme-color" content="#17616b">
<meta name="description" content="A free 2027 planner drawn as a building. Finish something and that day's window lights up.">'''
(site / 'index.html').write_text(page.replace('<!--HEAD-->', head))
for f in (src / 'app').iterdir():
    (site / f.name).write_bytes(f.read_bytes())
print(len(page) // 1024, 'KB')
