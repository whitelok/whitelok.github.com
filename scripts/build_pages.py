"""Publish static pages and compatibility redirects for legacy URLs."""
import argparse
import json
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class ProductComparison(HTMLParser):
    def __init__(self):
        super().__init__()
        self.players = []
        self.options = []
        self.walkthroughs = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == 'video' and attributes.get('id') == 'workspace-video':
            self.walkthroughs.append((attributes.get('src'), attributes.get('poster')))
        elif tag == 'video':
            self.players.append((attributes.get('id'), attributes.get('src'), attributes.get('poster')))
        if tag == 'a' and attributes.get('aria-controls') == 'restoration-video':
            self.options.append(attributes.get('href'))


def check_product_comparison(source, data):
    base = '/assets/products/ezvideorepair/monarch'
    directory = f'{base}/comparison'
    original = f'{directory}/original.mp4'
    expected = [original, f'{directory}/ezvr-flash-v2.mp4', f'{directory}/ezvr-flash-v1.mp4']
    comparison = ProductComparison()
    comparison.feed(data.decode('utf-8'))
    comparison.close()
    # The localized app walkthrough is independent of the three comparison clips.
    demo = f'{base}/ui-demo-{source.stem}.mp4'
    poster = f'{base}/ui-poster-{source.stem}.jpg'
    if len(comparison.walkthroughs) != 1:
        raise ValueError(f'{source}: expected one workspace demo')
    video, image = comparison.walkthroughs[0]
    for value, path in ((video, demo), (image, poster)):
        if not value or value.split('?', 1)[0] != path or not (ROOT / path.lstrip('/')).is_file():
            raise ValueError(f'{source}: expected local asset {path}')
    original_poster = f'{directory}/original.jpg'
    if comparison.players != [('restoration-video', original, original_poster)]:
        raise ValueError(f'{source}: expected the comparison player to start with {original}')
    if len(comparison.options) != len(expected) or set(comparison.options) != set(expected):
        raise ValueError(f'{source}: expected exactly the original, V1 and V2 comparison options')
    for media in [*expected, original_poster]:
        if not (ROOT / media.lstrip('/')).is_file():
            raise ValueError(f'{source}: missing comparison file {media}')


def redirect_page(target):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>EZVideoRepair</title>
<link rel="canonical" href="https://whitelok.github.io{target}">
<script>location.replace("{target}" + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url={target}">
</head>
<body><a href="{target}">EZVideoRepair</a></body>
</html>
'''.encode('utf-8')


def build(check=False, product_only=False, spanish_only=False):
    routes = json.loads((ROOT / 'src/routes.json').read_text(encoding='utf-8'))
    redirects = json.loads((ROOT / 'src/redirects.json').read_text(encoding='utf-8'))
    pages = {}
    for destination, source in routes.items():
        if product_only and not destination.startswith('ezvideorepair/'):
            continue
        if spanish_only and Path(source).stem != 'es':
            continue
        source = Path(source)
        pages[destination] = (ROOT / source).read_bytes()
        if check and source.parent == Path('src/pages/ezvideorepair/product'):
            check_product_comparison(source, pages[destination])

    for legacy, target in redirects.items():
        destination = target.removeprefix('/') + ('index.html' if target.endswith('/') else '')
        if legacy in routes or destination not in routes or not target.startswith('/'):
            raise ValueError(f'Invalid redirect: {legacy} -> {target}')
        if destination in pages:
            pages[legacy] = redirect_page(target)

    if check:
        stale = [name for name, data in pages.items() if not (ROOT / name).is_file() or (ROOT / name).read_bytes() != data]
        if stale:
            raise ValueError('Generated pages differ from sources: ' + ', '.join(stale))
    else:
        for name, data in pages.items():
            (ROOT / name).parent.mkdir(parents=True, exist_ok=True)
            (ROOT / name).write_bytes(data)
    return list(pages)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify published pages without writing')
    args = parser.parse_args()
    names = build(check=args.check)
    print(f'{"Checked" if args.check else "Built"} {len(names)} pages')
