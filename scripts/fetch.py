"""fetch.py: the free CC0 sky and surface pictures from Poly Haven (polyhaven.com, no account, no credit needed),
downloaded once into ~/.blockcast/assets and shared by every short.
  ./py fetch.py kit                     the starter set every set in the engine uses (about 40 MB, once)
  ./py fetch.py search brick            list skies (HDRIs) and textures whose names or tags match
  ./py fetch.py hdri belfast_sunset_puresky [2k]    one more sky
  ./py fetch.py texture red_brick_03 [1k]           one more surface (colour, normal, roughness)
A new texture is used in a shot as tex('red_brick_03', repeatX, repeatY); a new sky as sky: 'belfast_sunset_puresky'."""
import json, os, subprocess, sys
API = 'https://api.polyhaven.com'
BASE = os.path.expanduser(os.environ.get('BLOCKCAST_SHARED', '~/.blockcast')) + '/assets'
UA = 'blockcast-skill'
# the starter kit: name -> kind, resolution
KIT = {
    'kloofendal_48d_partly_cloudy_puresky': ('hdri', '2k'), 'belfast_sunset_puresky': ('hdri', '2k'),
    'qwantani_dusk_2_puresky': ('hdri', '2k'), 'rogland_clear_night': ('hdri', '2k'), 'lythwood_room': ('hdri', '1k'),
    'leafy_grass': ('texture', '1k'), 'asphalt_02': ('texture', '1k'), 'concrete_floor_02': ('texture', '1k'),
    'red_brick_03': ('texture', '1k'), 'laminate_floor_02': ('texture', '1k'), 'painted_plaster_wall': ('texture', '1k'),
    'roof_tiles_14': ('texture', '1k'), 'wood_planks': ('texture', '1k'), 'floor_tiles_06': ('texture', '1k'),
    'rectangular_paving': ('texture', '1k'), 'dirty_carpet': ('texture', '1k'),
}

def get(url):   # curl, so a Python without certificates still works
    return json.loads(subprocess.run(['curl', '-sfL', '-A', UA, url], capture_output=True, check=True).stdout)

def dl(url, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if os.path.exists(path) and os.path.getsize(path) > 0: return
    subprocess.run(['curl', '-sfL', '--retry', '3', '-A', UA, '-o', path + '.part', url], check=True)
    os.rename(path + '.part', path)

def fetch(kind, slug, res):
    files = get(f'{API}/files/{slug}')
    if kind == 'hdri':   # saved as <slug>.hdr so shots name it without a resolution
        dl(files['hdri'][res]['hdr']['url'], os.path.join(BASE, 'hdri', f'{slug}.hdr'))
    else:
        for m, short in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')):
            if m in files and res in files[m]:
                f = files[m][res].get('jpg') or files[m][res].get('png')
                dl(f['url'], os.path.join(BASE, 'tex', slug, f'{short}.jpg'))
    print('ok', kind, slug)

def main():
    a = sys.argv[1:]
    if not a: print(__doc__); return
    if a[0] == 'kit':
        for slug, (kind, res) in KIT.items(): fetch(kind, slug, res)
        print(BASE); return
    if a[0] == 'search':
        for kind in ('hdris', 'textures'):
            items = get(f'{API}/assets?type={kind}')
            hits = [k for k, v in items.items() if a[1] in k or any(a[1] in t for t in v.get('tags', []) + v.get('categories', []))]
            print(f'{kind}: ' + (', '.join(sorted(hits)[:40]) or '-'))
        return
    fetch(a[0], a[1], a[2] if len(a) > 2 else ('2k' if a[0] == 'hdri' else '1k'))

main()
