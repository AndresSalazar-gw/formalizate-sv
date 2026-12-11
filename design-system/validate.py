"""Comprobaciones estáticas de los tokens y del catálogo. No usa un navegador."""
import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def luminance(value):
    rgb = [int(value[index:index + 2], 16) / 255 for index in (1, 3, 5)]
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in rgb]
    return sum(a * b for a, b in zip(linear, (0.2126, 0.7152, 0.0722)))

def contrast(a, b):
    values = sorted((luminance(a), luminance(b)))
    return (values[1] + 0.05) / (values[0] + 0.05)

class Catalog(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.references = []
        self.scripts = []
        self.in_script = False
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.append(attrs['id'])
        for field in ('for', 'aria-describedby', 'aria-labelledby'):
            self.references.extend(attrs.get(field, '').split())
        if tag == 'script':
            self.in_script = True
    def handle_endtag(self, tag):
        if tag == 'script':
            self.in_script = False
    def handle_data(self, data):
        if self.in_script:
            self.scripts.append(data)

tokens = json.loads((ROOT / 'tokens.json').read_text())
results = []
for theme, colors in tokens['color'].items():
    for value in colors.values():
        assert re.fullmatch(r'#[a-fA-F0-9]{6}', value), value
    cases = [(name, surface, 4.5) for name in ('text', 'textSecondary') for surface in ('background',)]
    cases += [('primary', 'surface', 4.5), ('onPrimary', 'primary', 4.5)]
    cases += [('controlBorder', surface, 3) for surface in ('background', 'surface', 'primarySoft', 'support')]
    cases += [(kind, kind + 'Soft', 4.5) for kind in ('success', 'warning', 'error')]
    for foreground, background, minimum in cases:
        ratio = contrast(colors[foreground], colors[background])
        assert ratio >= minimum, (theme, foreground, background, ratio)
        results.append({'theme': theme, 'foreground': foreground, 'background': background, 'ratio': round(ratio, 2), 'minimum': minimum})

html = (ROOT / 'index.html').read_text()
catalog = Catalog()
catalog.feed(html)
assert len(catalog.ids) == len(set(catalog.ids)), 'IDs repetidos'
assert all(reference in catalog.ids for reference in catalog.references), 'Referencia de etiqueta sin destino'
assert '<html lang="es-SV">' in html
assert 'fetch(' not in html and 'getUserMedia' not in html
for css_file in ('tokens.css', 'components.css'):
    css = (ROOT / css_file).read_text()
    assert css.count('{') == css.count('}'), css_file

script_file = ROOT / '.catalog-syntax-check.js'
script_file.write_text('\n'.join(catalog.scripts))
try:
    checked = subprocess.run(['node', '--check', str(script_file)], capture_output=True, text=True)
    assert checked.returncode == 0, checked.stderr
finally:
    script_file.unlink(missing_ok=True)

output = {
    'date': '2026-12-10',
    'staticChecks': ['JSON válido', 'Formato de colores', 'Contrastes calculados', 'IDs únicos', 'Referencias de etiquetas existentes', 'Idioma es-SV', 'JavaScript: node --check', 'Llaves CSS equilibradas', 'Sin micrófono ni llamadas de red en el catálogo'],
    'contrastChecks': results,
    'notExecuted': ['Navegador real', 'Reflujo visual a 320 px', 'Zoom 200%', 'Lector de pantalla', 'Reconocimiento de pictogramas con personas de poca lectura', 'Disponibilidad real de voces locales'],
    'twentyFirstReview': {'errors': 0, 'warnings': 0, 'suggestions': 17, 'scope': 'Revisión local determinista; véase sources/21st-provenance.json'}
}
(ROOT / 'validation.json').write_text(json.dumps(output, ensure_ascii=False, indent=2) + '\n')
print('Comprobaciones estáticas correctas:', len(results), 'contrastes; IDs y JavaScript válidos.')
