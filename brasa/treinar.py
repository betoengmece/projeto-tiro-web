"""Treino por imitação. Execute com Python, numpy e scikit-learn na pasta brasa."""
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
model = MLPRegressor(hidden_layer_sizes=(96,60,48),random_state=42,max_iter=60,tol=.00001)
model.fit(X[:-5000], Y[:-5000])
weights = np.concatenate([p.ravel() for w,b in zip(model.coefs_,model.intercepts_) for p in (w,b)])
assert weights.size==10000
scale = np.max(np.abs(weights))/32767
packed = np.round(weights/scale).astype('<i2')
print('Concordância em 5000 exemplos reservados:',np.mean(model.predict(X[-5000:]).argmax(1)==Y[-5000:].argmax(1)))
with open('pesos.js','w') as out:
    print('// Gerado por treinar.py. Int16 little-endian.\nexport const scale =',float(scale),file=out)
    print("export const data = '"+b64encode(packed).decode()+"'",file=out)
