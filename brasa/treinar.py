"""Política por imitação e previsão de estados latentes. Execute com Python, numpy e scikit-learn na pasta brasa."""
import numpy as np
from sklearn.neural_network import MLPRegressor
from base64 import b64encode

rng = np.random.default_rng(42)
n = 45000
hp, target, dist = rng.random((3,n))
hit, ready, wet, ranged = rng.binomial(1,.45,(4,n))
left, right = rng.integers(0,4,(2,n))/3
support = np.minimum(1,left+right)
close = 1-dist
X = np.array([hp,target,dist,hit,ready,left,right,support,wet,ranged]).T

# Preferências de combate em exemplos sintéticos. Distância em unidades de 10 m.
finish = np.maximum(0,1-3*target)*ready
attack = .7 + dist + .45*ready + .4*hp + 1.7*finish + .2*support
flank = .35 + .55*dist + .6*support + .36*hit + .21*(1-ready) + .2*hp
retreat = (1-hp)*(.65 + .95*hit + .52*support) + .38*wet + .34*(1-ready) + .82*ranged*close + .26*hit - .8*dist
Y = np.stack([attack,flank+1.4*(right-left),flank+1.4*(left-right),retreat],axis=1)
model = MLPRegressor(hidden_layer_sizes=(80,54,48),random_state=42,max_iter=60,tol=.00001)
model.fit(X[:-5000], Y[:-5000])
weights = np.concatenate([p.ravel() for w,b in zip(model.coefs_,model.intercepts_) for p in (w,b)])
print('Imitação',np.mean(model.predict(X[-5000:]).argmax(1)==Y[-5000:].argmax(1)))
# Pequeno simulador de decisões. O atraso e a viagem são segundos normalizados.
# Dois futuros por estado, com o mesmo choque externo para ambas as ações.
from sklearn.decomposition import PCA
from sklearn.linear_model import Ridge
hp,player,risk,cover,cost,travel,hit,level=rng.random((8,36000))
hit=(hit>.7).astype(float)
def obs(h,p,r,c,d,t,b,l):
    return np.stack([h,p,r,c,d,t,b,l,h*h,r*r],axis=1)
current=obs(hp,player,risk,cover,cost,travel,hit,level)
shock=rng.uniform(.6,1.4,len(hp))
clip=lambda x:np.clip(x,0,1)
def future(eat):
    exposure=(risk*.55+hit*.45)*(1-.45*cover)*shock
    duration=cost*16+travel*5
    loss=exposure*(.17+.19*duration if eat else .23)
    live=hp>loss
    h=np.where(live,1 if eat else hp-loss,0)
    l=clip(level+.2*live) if eat else level
    p=clip(player-.29*risk*(.5+.5*cover)*(1 if not eat else .32*cover))
    return obs(h,p,risk,cover,cost,travel,hit,l)
def value(a):
    h,p,r,c,d,t,b,l,_,_=a.T
    return 1.15*h-2.3*p+2*l-.7*d-.45*t+.42*c+1.5*(p<.01)-1.4*(h<.01)
# PCA mantém o alvo fixo durante o treino do preditor e impede colapso.
F=np.stack([future(False),future(True)],axis=1).reshape(-1,10)
cut=64000
enc=PCA(8,svd_solver='full').fit(np.vstack([current[:cut//2],F[:cut]]))
Z=enc.transform(F)
A=np.hstack([np.repeat(enc.transform(current),2,axis=0),np.tile(np.eye(2),(len(current),1))])
pred=MLPRegressor(hidden_layer_sizes=(95,),random_state=7,max_iter=85,tol=.000005)
pred.fit(A[:cut],Z[:cut])
head=Ridge(.01).fit(Z[:cut],value(F[:cut]))
out=pred.predict(A[cut:])
print('MSE latente',np.mean((out-Z[cut:])**2),'persistência',np.mean((A[cut:,:8]-Z[cut:])**2))
print('Escolha em 4000 pares',np.mean(head.predict(out).reshape(-1,2).argmax(1)==value(F[cut:]).reshape(-1,2).argmax(1)))
weights=np.concatenate([weights,enc.components_.T.ravel(),-enc.mean_@enc.components_.T,
    *[p.ravel() for pair in zip(pred.coefs_,pred.intercepts_) for p in pair],
    head.coef_,[head.intercept_]])
assert weights.size==10000
scale=float(np.max(np.abs(weights))/32767)
packed=np.round(weights/scale).astype('<i2')
with open('pesos-fusao.js','w') as out:
    print('// Gerado por treinar.py. Int16 little-endian.\nexport const scale =',scale,file=out)
    print("export const data = '"+b64encode(packed).decode()+"'",file=out)
