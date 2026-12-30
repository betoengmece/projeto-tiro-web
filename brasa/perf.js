// Utilitários de desempenho. Nada aqui altera regra de jogo: só como as coisas são desenhadas.
import * as T from './three.module.min.js'

// ---------------------------------------------------------------- malhas
// Junta as peças fixas de cada grupo (osso) em uma malha só, com a cor em cada vértice.
// Os grupos continuam existindo, então animação, visibilidade e escala por grupo não mudam.
// Peça que precise se mover ou trocar de cor sozinha: marque  mesh.userData.solta = true
// Objetos criados depois podem chamar bake(objeto) ao final da montagem (ou nem chamar).
const comum=new T.MeshStandardMaterial({roughness:.86,vertexColors:true})
export function bake(root){
 const grupos=[]
 root.traverse(o=>{if(!o.isMesh)grupos.push(o)})
 for(const grupo of grupos){
 const lotes=new Map()
 for(const o of grupo.children){
 if(!o.isMesh||o.userData.solta||o.children.length||!o.visible||!o.geometry.index||Array.isArray(o.material)||o.geometry.attributes.color)continue
 // Só materiais marcados como "liso" (cor simples) podem dividir o mesmo lote.
 const chave=o.material.userData.liso?comum:o.material
 if(!lotes.has(chave))lotes.set(chave,[])
 lotes.get(chave).push(o)
 }
 for(const [material,lista] of lotes){
 if(lista.length<2&&material!==comum)continue
 const junta=new T.Mesh(juntar(lista),material)
 grupo.remove(...lista);grupo.add(junta)
 junta.matrixAutoUpdate=false
 }
 }
 return root
}
function juntar(lista){
 let nv=0,ni=0
 for(const o of lista){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index.count}
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),cor=new Float32Array(nv*3),ind=nv>65535?new Uint32Array(ni):new Uint16Array(ni)
 let v=0,k=0
 for(const o of lista){
 o.updateMatrix()
 const g=o.geometry.clone().applyMatrix4(o.matrix),n=g.attributes.position.count,{r,g:verde,b}=o.material.color
 pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3)
 for(let i=v;i<v+n;i++){cor[i*3]=r;cor[i*3+1]=verde;cor[i*3+2]=b}
 for(const i of g.index.array)ind[k++]=i+v
 v+=n;g.dispose()
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(cor,3));g.setIndex(new T.BufferAttribute(ind,1))
 return g
}

// ---------------------------------------------------------------- brilhos
// Cada cor de brilho vira uma imagem pronta, em vez de um gradiente novo por chamada.
const brilhos=new Map()
export function glow(ctx,x,y,rx,ry,col){
 let img=brilhos.get(col)
 if(!img){
 img=document.createElement('canvas');img.width=img.height=128
 const c=img.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,128,128)
 if(brilhos.size>63)brilhos.clear()
 brilhos.set(col,img)
 }
 ctx.drawImage(img,x-rx,y-ry,rx*2,ry*2)
}

// ---------------------------------------------------------------- texto
// Só mexe na página quando o texto muda de fato.
export function setText(el,s){if(el.textContent!==s)el.textContent=s}

// ---------------------------------------------------------------- resolução
// Limita os pixels por camada e reduz a resolução se o aparelho não acompanhar.
const LIMITE=3.4e6,NIVEIS=[1,.8,.65,.5]
export function quality(redimensionar){
 let nivel=0,n=0,soma=0,pular=30,antes=0,travado=false,bons=0,subiu=false
 function trocar(v){nivel=v;pular=20;n=soma=bons=0;redimensionar()}
 return {
 get level(){return nivel},
 ratio(w,h){
 const d=Math.min(2,devicePixelRatio||1,Math.sqrt(LIMITE/(w*h)))
 return Math.max(Math.min(1,d),d*NIVEIS[nivel])
 },
 // Pausa, aba oculta ou janela nova: recomeça a medição.
 reset(liberar){n=soma=bons=0;pular=30;antes=0;if(liberar)travado=false},
 sample(ms){
 if(ms>250){n=soma=0;pular=10;return}
 if(pular>0){pular--;return}
 soma+=ms
 if(++n<60)return
 const media=soma/n;n=soma=0
 if(antes){
 // Baixar não ajudou (ex.: modo economia limita a 30 fps): devolve a nitidez.
 const ajudou=media<antes*.9;antes=0
 if(!ajudou){travado=true;trocar(nivel-1);return}
 }
 if(media>21){
 bons=0
 if(!travado&&nivel<NIVEIS.length-1){antes=media;trocar(nivel+1)}
 }else if(nivel&&!subiu&&++bons>=20){subiu=true;trocar(nivel-1)}
 }
 }
}
