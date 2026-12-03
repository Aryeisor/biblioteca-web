import json
from paleta import ratio
p={k:tuple(v[:3]) for k,v in json.load(open('pal.json')).items()}
H={k:v[3] for k,v in json.load(open('pal.json')).items()}
CLARO={'background':'papel-50','foreground':'papel-950','card':'blanco','card-foreground':'papel-950',
 'muted':'papel-100','muted-foreground':'papel-700','border':'papel-200','border-strong':'papel-300','input':'papel-500',
 'primary':'bosque-700','primary-foreground':'papel-50','secondary':'papel-100','secondary-foreground':'papel-950',
 'accent':'papel-100','accent-foreground':'papel-950','highlight':'terracota-700','highlight-foreground':'papel-50',
 'link':'bosque-700','ring':'terracota-600','destructive':'rojo-700','destructive-foreground':'papel-50',
 'success-soft':'verde-100','success-strong':'verde-800','warning-soft':'ambar-100','warning-strong':'ambar-800',
 'danger-soft':'rojo-100','danger-strong':'rojo-800','info-soft':'azul-100','info-strong':'azul-800',
 'neutral-soft':'papel-100','neutral-strong':'papel-800'}
OSCURO={'background':'papel-950','foreground':'papel-100','card':'papel-900','card-foreground':'papel-100',
 'muted':'papel-900','muted-foreground':'papel-400','border':'papel-800','border-strong':'papel-600','input':'papel-500',
 'primary':'bosque-400','primary-foreground':'papel-950','secondary':'papel-800','secondary-foreground':'papel-100',
 'accent':'papel-800','accent-foreground':'papel-100','highlight':'ladrillo','highlight-foreground':'papel-50',
 'link':'bosque-300','ring':'terracota-300','destructive':'rojo-400','destructive-foreground':'papel-950',
 'success-soft':'verde-900','success-strong':'verde-200','warning-soft':'ambar-900','warning-strong':'ambar-200',
 'danger-soft':'rojo-900','danger-strong':'rojo-200','info-soft':'azul-900','info-strong':'azul-200',
 'neutral-soft':'papel-800','neutral-strong':'papel-200'}
PARES=[('foreground','background',4.5),('foreground','card',4.5),('muted-foreground','background',4.5),('muted-foreground','muted',4.5),
 ('muted-foreground','card',4.5),('primary-foreground','primary',4.5),('secondary-foreground','secondary',4.5),('highlight-foreground','highlight',4.5),
 ('link','background',4.5),('link','card',4.5),('destructive-foreground','destructive',4.5),('destructive','background',4.5),
 ('input','background',3),('input','card',3),('ring','background',3),('ring','card',3),('primary','background',3),
 ('success-strong','success-soft',4.5),('warning-strong','warning-soft',4.5),('danger-strong','danger-soft',4.5),('info-strong','info-soft',4.5),('neutral-strong','neutral-soft',4.5)]
for nombre,T in (('CLARO',CLARO),('OSCURO',OSCURO)):
    print('==',nombre); malos=0
    for a,b,m in PARES:
        r=ratio(p[T[a]],p[T[b]]); ok=r>=m; malos+=not ok
        print(f"{'OK ' if ok else 'XX '}{r:5.2f} (min {m}) {a} {H[T[a]]} / {b} {H[T[b]]}")
    print('fallos:',malos)
json.dump({'claro':CLARO,'oscuro':OSCURO},open('roles.json','w'))
