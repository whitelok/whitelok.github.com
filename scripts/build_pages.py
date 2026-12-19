"""Publish maintained static page sources to their existing public URLs."""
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
            self.players.append((attributes.get('id'), attributes.get('src')))
        if tag == 'a' and attributes.get('aria-controls') == 'restoration-video':
            self.options.append(attributes.get('href'))


def check_product_comparison(source, data):
    directory = 'assets/products/ezvideorepair/usgs-flume/comparison'
    original = f'{directory}/original.mp4'
    expected = [original, f'{directory}/ezvr-flash-v2.mp4', f'{directory}/v1-int8.mp4']
    comparison = ProductComparison()
    comparison.feed(data.decode('utf-8'))
    comparison.close()
    # The localized app walkthrough is independent of the three comparison clips.
    base = 'assets/products/ezvideorepair/usgs-flume'
    demo = f'{base}/ui-demo-{source.stem}.mp4'
    poster = f'{base}/ui-poster-{source.stem}.jpg'
    if len(comparison.walkthroughs) != 1:
        raise ValueError(f'{source}: expected one workspace demo')
    video, image = comparison.walkthroughs[0]
    for value, path in ((video, demo), (image, poster)):
        if not value or value.split('?', 1)[0] != path or not (ROOT / path).is_file():
            raise ValueError(f'{source}: expected local asset {path}')
    if comparison.players != [('restoration-video', original)]:
        raise ValueError(f'{source}: expected the comparison player to start with {original}')
    if len(comparison.options) != len(expected) or set(comparison.options) != set(expected):
        raise ValueError(f'{source}: expected exactly the original, V1 and V2 comparison options')
    for media in expected:
        if not (ROOT / media).is_file():
            raise ValueError(f'{source}: missing comparison file {media}')


def build(check=False, product_only=False, spanish_only=False):
    routes = json.loads((ROOT / 'src/routes.json').read_text(encoding='utf-8'))
    pages = {}
    for destination, source in routes.items():
        if product_only and not destination.startswith('ezvideorepair'):
            continue
        if spanish_only and not destination.endswith('_es.html'):
            continue
        source = Path(source)
        pages[destination] = (ROOT / source).read_bytes()
        if check and source.parent == Path('src/pages/ezvideorepair/product'):
            check_product_comparison(source, pages[destination])

    if check:
        stale = [name for name, data in pages.items() if not (ROOT / name).is_file() or (ROOT / name).read_bytes() != data]
        if stale:
            raise ValueError('Generated pages differ from sources: ' + ', '.join(stale))
    else:
        for name, data in pages.items():
            (ROOT / name).write_bytes(data)
    return list(pages)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify published pages without writing')
    args = parser.parse_args()
    names = build(check=args.check)
    print(f'{"Checked" if args.check else "Built"} {len(names)} pages')
