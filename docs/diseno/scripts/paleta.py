import math, json, sys
def oklch_to_lin(L,C,h):
    a=C*math.cos(math.radians(h)); b=C*math.sin(math.radians(h))
    l_=L+0.3963377774*a+0.2158037573*b; m_=L-0.1055613458*a-0.0638541728*b; s_=L-0.0894841775*a-1.2914855480*b
    l,m,s=l_**3,m_**3,s_**3
    return (4.0767416621*l-3.3077115913*m+0.2309699292*s, -1.2684380046*l+2.6097574011*m-0.3413193965*s, -0.0041960863*l-0.7034186147*m+1.7076147010*s)
def ingamut(L,C,h):
    return all(-1e-4<=v<=1+1e-4 for v in oklch_to_lin(L,C,h))
def fit(L,C,h):
    while C>0 and not ingamut(L,C,h): C-=0.002
    return round(max(C,0),3)
def enc(v):
    v=min(max(v,0),1); return 12.92*v if v<=0.0031308 else 1.055*v**(1/2.4)-0.055
def hexc(L,C,h): return '#'+''.join('%02x'%round(enc(v)*255) for v in oklch_to_lin(L,C,h))
def lum(L,C,h):
    r,g,b=[min(max(v,0),1) for v in oklch_to_lin(L,C,h)]; return 0.2126*r+0.7152*g+0.0722*b
def ratio(a,b):
    la,lb=lum(*a),lum(*b); hi,lo=max(la,lb),min(la,lb); return (hi+0.05)/(lo+0.05)
STEPS={50:.975,100:.948,200:.9,300:.83,400:.74,500:.645,600:.555,700:.47,800:.39,900:.31,950:.225}
HUES={ # nombre: (hue, croma max)
 'papel':(75,0.018),'bosque':(158,0.13),'terracota':(42,0.16),
 'verde':(145,0.16),'ambar':(75,0.16),'rojo':(25,0.19),'azul':(250,0.14)}
def taper(k): # menos croma en los extremos
    return {50:.25,100:.4,200:.6,300:.8,400:.95,500:1,600:1,700:.92,800:.8,900:.65,950:.5}[k]
pal={}
for n,(h,cm) in HUES.items():
    for k,L in STEPS.items():
        c=cm if n=='papel' and k<=100 and False else cm*taper(k)
        if n=='papel': c=cm*(0.6 if k in(50,950) else 1)
        pal[f'{n}-{k}']=(L,fit(L,c,h),h)
pal['blanco']=(1,0,0)
pal['ladrillo']=(0.52,fit(0.52,0.13,38),38)
json.dump({k:[*v,hexc(*v)] for k,v in pal.items()},open('pal.json','w'))
