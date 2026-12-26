"""Genera index.html (un solo archivo) a partir de plantilla.html, logica.js y el JSON de datos.
Uso: python3 construir.py datos.json salida.html [--web]
--web añade lo necesario para instalarla en el móvil y usarla sin conexión."""
import json,re,sys,pathlib
aqui=pathlib.Path(__file__).parent
d=json.load(open(sys.argv[1],encoding='utf-8'))
d['festivos']=json.load(open(aqui/'festivos.json',encoding='utf-8'))
aj=json.load(open(aqui/'ajustes.json',encoding='utf-8'))
def fecha(t):
    a,m,x=t.split('/')[::-1]
    return f'20{a[-2:]}-{m}-{x}'
for l in d['lineas']:
    l['corto']=aj['corto'].get(l['id'],l['id'])
    l['nombre']=re.sub(r'^(L\d+|VAL|PS|JAB) ','',l['nombre'])
    l['estado']=[{k:e[k] for k in('dias','tipo','texto','desdeHora') if k in e} for e in aj['estado'] if e['linea']==l['id']]
    for s in l['sentidos']:
        for h in s['horarios']:
            # Los periodos de temporada llevan sus fechas en el texto literal de la fuente
            f=[fecha(x) for x in re.findall(r'\d\d/\d\d/\d\d',h.get('periodo') or '')]
            if f: h['desde']=f[0]
            if len(f)>1: h['hasta']=f[1]
        s['horarios'].sort(key=lambda h:bool(h.get('periodo')))
d['renombradas']=aj['renombradas']
d['web']='--web' in sys.argv # la página de Claude no permite usar la ubicación
d['contacto']=aj.get('contacto')
j=json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
t=(aqui/'plantilla.html').read_text(encoding='utf-8')
t=t.replace('<script src="logica.js"></script>','<script>\n'+(aqui/'logica.js').read_text(encoding='utf-8')+'</script>').replace('/*DATOS*/',j)
WEB='''<meta name="description" content="Próximos buses, líneas y horarios de los autobuses urbanos de Jaén. App no oficial.">
<meta name="theme-color" content="#4a1c68">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icono-192.png">
<link rel="apple-touch-icon" href="icono-192.png">
<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>'''
t=t.replace('<!--WEB-->\n',WEB+'\n' if '--web' in sys.argv else '')
pathlib.Path(sys.argv[2]).write_text(t,encoding='utf-8')
