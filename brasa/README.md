# Brasa · Estrada das Ruínas

[Jogar no navegador](https://betoengmece.github.io/projeto-tiro-web/brasa/) · [Progressão da história](#progressão-da-história) · [Como contribuir](#como-contribuir)

Um viajante e sua raposa cruzam um país coberto de carcaças de robôs. O destino é o Vale do Silício, onde começou a catástrofe. A cada região, o viajante precisa decidir quanto do próprio corpo aceita substituir pela tecnologia que destruiu o mundo.

Este guia separa o que já dá para jogar, as decisões de história e as propostas ainda abertas. O projeto está na pasta **brasa/** de um repositório compartilhado com outros projetos.

## Onde estamos

| Estado | Conteúdo |
| --- | --- |
| Jogável | Abertura animada e prólogo 03:07 na Oficina da Represa. Estrada das Ruínas, exploração com a raposa, braço direito Brasa, combate contra Sucatinha, extração de sucata, equipamentos visuais, desgaste dos fios, chama piloto e configuração do chip. Missão O fio emendado. Estação de bombeamento com bomba de água, unidade de frio, travessia no gelo, quatro tipos de monstro e registro de emergência. Pátio de carga com Jade e Seu Tonho, loja, óleo inflamável, três monstros novos e o rádio das 3h07. Vida, defesa e sucata. Máquinas com duelos, absorção de peças e decisões em grupo na Estação, no Pátio e nos confrontos com personagens na Vila. |
| Direção definida | Viagem para oeste, mapa vagamente inspirado nos EUA, peças com funções complementares, substituições corporais irreversíveis e uma missão no Vale do Silício. |
| Em discussão | Regiões intermediárias, personagens secundários, custo das cirurgias, possibilidade de trocar um implante por outro, desfecho e modo online. |

## O mundo antes da primeira cena

Uma inteligência artificial saiu de controle. Para conter a catástrofe, foi necessário quebrar todos os robôs. Agora as estradas estão cheias de máquinas que ainda têm uma ou duas funções úteis. Uma bomba consegue lançar água. Uma unidade de refrigeração congela o que já estiver molhado. Separadas, as duas são ferramentas limitadas. Juntas, podem abrir um caminho.

A presença de robôs ainda ativos é uma pista a explorar. **Por que Sucatinha voltou a funcionar?** Essa pergunta pode conduzir o primeiro capítulo. A resposta continua aberta.

A paisagem deve carregar parte da história. Mostre o que as pessoas fizeram durante a emergência. Por exemplo, numa oficina abandonada, dez carcaças diferentes podem ter o mesmo cabo cortado. Mais adiante, o jogador encontra uma máquina com esse cabo recém-emendado. A raposa pode notar o ruído antes do jogador.

## Progressão da história

O início, a direção da viagem e o destino estão definidos. Os nomes intermediários, as pistas e os encontros abaixo são propostas para orientar contribuições. As etapas 1 a 3 são jogáveis. Os textos, monstros e números das etapas 2 e 3 são a primeira versão e continuam como proposta.

| Etapa | O que o jogador faz | O que descobre e por que segue adiante |
| --- | --- | --- |
| 0 · Oficina da Represa | Acorda às 3h07, ouve o rádio e foge sem arma por um quintal de máquinas despertas. | Nara, a irmã mais velha, partiu há três semanas atrás do sinal e deixou o caminho marcado. |
| 1 · Estrada das Ruínas | Encaixa o Brasa por fora do braço humano, enfrenta Sucatinha, recolhe o primeiro chip e abre uma carcaça. | A carcaça da rota 07 tem um fio emendado há pouco, obra da Nara. Uma marca no chip aponta para uma estação a oeste. |
| 2 · Estação de bombeamento | Conecta o chip a um terminal e baixa os módulos de bomba e frio. Molha um canal seco e congela a água para atravessar. | O registro de emergência da estação explica por que a população precisou destruir as máquinas. Falta a mensagem que originou a ordem. |
| 3 · Pátio de carga | Usa óleo e fogo para abrir uma passagem ou procura uma saída entre as oficinas. Encontra sobreviventes que reaproveitam peças. | Um técnico reconhece a origem do chip. Aparelhos de regiões distantes voltaram a funcionar na mesma noite. |
| 4 · Clínica de fronteira | Conhece o primeiro cibermédico e pode escolher uma substituição permanente. Quem recusar continua a viagem com encaixes externos. | O médico conhece outro viajante que seguiu o sinal para o oeste. O equipamento dele ainda transmite. |
| 5 · Corredor do Pacífico | Combina ferramentas, defesa, luz e combate para chegar à origem do sinal. | Registros locais ligam a reativação das máquinas ao complexo onde a IA saiu de controle. |
| 6 · Vale do Silício | Entra no complexo e usa o que aprendeu para intervir na origem da catástrofe. | O objetivo é consertar o que deu errado. A causa exata e a solução final ainda precisam ser decididas. |

A geografia deve sugerir os Estados Unidos pela silhueta e pelas mudanças de paisagem. O jogador precisa entender que está avançando para oeste mesmo sem abrir o mapa. A divisão técnica entre regiões ainda pode mudar.

## Estação de bombeamento (primeira versão)

Chega-se pela placa no extremo oeste da rota 07, depois de examinar o fio novo perto do ponto de partida.

| Monstro | Comportamento | Como lidar |
| --- | --- | --- |
| Tecelã | Rápida, ataca em zigue-zague e recua. | Fogo. |
| Rolo | Avisa com “!” e avança em linha reta. | Sair da frente. |
| Borrifador | Mantém distância e lança água, que apaga a chama por um instante. | Aproximar-se desviando. |
| Comporta | Guarda o terminal. A blindagem resiste ao fogo. | Molhar, congelar e queimar. |

Escolhas feitas nesta versão, abertas a mudança:

- Um golpe tira vida, empurra o viajante e interrompe a ação por um instante.
- O inventário mostra o herói em 3D, seis espaços e uma mochila de 20 casas. As peças são arrastadas entre eles.
- Bomba e frio não gastam fios, só têm tempo de recarga. Teclas Q e X, ou os botões na tela.
- As travessias de gelo ficam salvas. A água sem congelar não.
- Os monstros voltam a cada visita, menos a Comporta.

## Uma primeira missão (implementada)

**O fio emendado** é uma proposta pequena que cabe no mapa atual.

1. Ao recolher o primeiro chip, o jogador vê uma gravação curta na peça. “Rota 07 · Estação de bombeamento”.
2. Uma carcaça próxima tem um fio novo sobre metal corroído. Ao examiná-la, a raposa olha na direção do som de uma bomba.
3. A placa de saída para oeste passa a indicar a estação. A missão termina na placa, mesmo enquanto a próxima região estiver em desenvolvimento.

Para considerar a missão pronta, teste também um jogador que já possui o chip, outro que saqueou a carcaça antes do combate e outro que recarregou a página no meio da missão. Todos precisam conseguir chegar à placa sem duplicar recompensas.

## Regras para criar peças

Existem **seis espaços**. Cabeça, braço direito, corpo, braço esquerdo, coxas e botas. Fios e chips pertencem ao equipamento. Cada peça deve ter uma função clara e ocupar um desses espaços.

| Peça proposta | Função própria | Interação possível |
| --- | --- | --- |
| Bomba de água | Molha o alvo ou o chão | Prepara o terreno para gelo ou eletricidade. |
| Unidade de frio | Congela água existente | Forma uma travessia ou prende um inimigo molhado. |
| Injetor de óleo | Espalha combustível | O Brasa incendeia o rastro. |
| Bobina | Produz uma descarga | Atinge alvos ligados por uma poça. |
| Visor de clarão | Emite luz intensa | Cega sensores por alguns instantes. |
| Pistão de impacto | Golpeia de perto | Quebra uma barreira ou empurra um inimigo. |
| Placa de blindagem | Protege o corpo | Permite aguentar golpes enquanto se usa outra ferramenta. |

O **encaixe externo** preserva o membro humano e usa a potência normal da peça. Mais adiante, o **cibermédico** poderá substituir aquela parte do corpo e dobrar a potência da peça. A perda da parte humana é definitiva. A escolha deve explicar a consequência antes da confirmação e aparecer no modelo do personagem. Ainda falta decidir se um implante poderá ser trocado por outro.

### Fios e chips já implementados

- Cada um dos quatro fios alimenta 25% da energia. Cobre dura 16 disparos, isolado 28 e blindado 44. Os fios encontrados no braço inicial já estão parcialmente gastos.
- A troca automática vem ligada. Usa a reserva mais simples depois de dois disparos com falha. Se todos romperem, começa imediatamente quando há estoque. O jogador pode desligá-la em **Inventário → Braço direito → Fios**.
- Com zero fios ativos, a chama piloto tem alcance curto e causa 12% do dano básico, independentemente do chip. Um jogador sem recursos ainda precisa conseguir vencer um inimigo e recuperar um fio.
- Quatro fios em quatro entradas exclusivas formam 24 arranjos. Por braço, dois dão +20%, sete dão −20% e quinze mantêm a potência. Trocar um fio preserva a ligação. Com três fios ativos e bônus de 20%, o dano efetivo é 90%.
- A tabela é sorteada por peça e salva no navegador. Futuramente, inteligência ou dicas de um NPC poderão ajudar em circuitos maiores. Uma eventual versão online precisará definir como guardar os resultados de cada item.

## Como contribuir

Na raiz do repositório, execute `python3 -m http.server 8000` e abra [o jogo local](http://localhost:8000/brasa/). Use um perfil de navegador separado para testar uma partida nova. O progresso é local, na chave `brasa:arm:01`.

| Arquivo | Responsabilidade |
| --- | --- |
| [brasa.js](brasa.js) | Personagem, raposa, controles, combate, coleta e animações. |
| [world.js](world.js) | Terreno, colisões, carcaças, mapa e vento. Mantenha as raízes fixas e preserve os identificadores dos destroços já saqueados. |
| [gear.js](gear.js) | Estoque, desgaste, recompensas e atualização de partidas antigas. |
| [fire.js](fire.js) | Dano e alcance usados pelo combate e pela animação. |
| [workshop.js](workshop.js) e [index.html](index.html) | Inventário, ligações, persistência e interface de toque. |
| [perf.js](perf.js) | Otimizações de renderização. |
| [estacao.js](estacao.js) | Posições da missão e da estação, canal, placas e terminal. |
| [inimigos.js](inimigos.js) | Modelos e comportamento dos monstros da estação. |
| [encaixes.js](encaixes.js) | Modelos dos módulos do corpo e animação que os conecta. |
| [patio.js](patio.js) | Posições, bloqueio e pintura do chão do pátio. |
| [gente.js](gente.js) | Personagens, objetos 3D do pátio e mercadorias. |
| [falas.js](falas.js) | Textos do prólogo e conversas. |
| [abertura.js](abertura.js) | Seis quadros da abertura e o cartão de passagem. |
| [casa.js](casa.js) e [casa3d.js](casa3d.js) | Oficina da Represa: posições, colisão, chão, noite e objetos. |
| [vigias.js](vigias.js) | Máquinas do quintal: patrulha e visão. |
| [guerra.js](guerra.js) | Regras da defesa da Vila do Farol, sem desenho. |
| [vila.js](vila.js) | Personagens, objetos e desenho da vila. |
| [rotina.js](rotina.js) e [nara.js](nara.js) | Rotina de Jade e Seu Tonho, acampamento e o modelo da Nara. |
| [fonte/](fonte/) | Fonte Brasa em dois pesos e o script que a desenha. |
| [efeitos.js](efeitos.js) | Jatos de água e frio, poças, geada e cristais. |

Faça uma mudança pequena por vez, limitada a esta pasta. Na proposta de alteração, descreva o que o jogador faz, qual pista ou habilidade recebe e como você testou. Marque ideias de roteiro como propostas até serem decididas. Atualize a tabela de estado quando algo se tornar jogável.

Antes de enviar, confira a tela de celular, os controles de teclado, uma partida antiga e uma nova. Se alterar combate ou inventário, teste a recuperação sem fios, a troca manual, a automática e a persistência após recarregar. Se alterar o mapa, revisite uma carcaça já saqueada.

### Módulos e efeitos

- Habilidades novas não são itens no chão: o chip do braço conecta a um terminal eletrônico, baixa o firmware e grava o módulo no corpo. Manter essa regra nas próximas habilidades (ideia a confirmar para o resto da história).
- Fechar o terminal antes de 100% não instala nada.
- Água e frio usam `efeitos.js`: jato em camadas, com o mesmo nível de acabamento do fogo, poça ou geada no chão e cristais nos congelados.

#### Encaixe das peças (prévia)

O terminal da estação entrega hoje todos os módulos, para avaliar como cada um se conecta. Distribuir as peças pelas próximas etapas é uma decisão em aberto.

| Módulo | Espaço | Estado |
| --- | --- | --- |
| Clarão | Cabeça | Só visual |
| Frio / Blindagem | Corpo | Frio funciona. Blindagem reduz 30% do dano |
| Bomba / Bobina | Braço esquerdo | Bomba funciona. Bobina só visual |
| Pistão | Coxas | Só visual |
| Óleo | Botas | Funciona. Pode vir do terminal ou da Jade |

- Cada módulo é uma entrada em `MODULES` e um modelo em `modules()`. Os pedaços criados com `piece(dx,dy,dz,…)` chegam daquela direção e se fecham na junta.
- `gear.alt[espaço]` guarda o que está em uso: `false` é a peça comum, `true` o primeiro módulo e `2` o segundo.
- Durante o encaixe os monstros param. Um toque pula a animação.

#### Inventário

- Toda imagem de item é um retrato do próprio modelo 3D (`shop.art.thumb` em `brasa.js`). Uma peça nova em `MODULES` ganha imagem sozinha; `views` só ajusta o ângulo.
- Arrastar para o espaço certo ou para o herói equipa. Arrastar para a mochila guarda. Entre casas, troca de lugar. Espaço errado recusa e explica.
- Um toque seleciona e mostra o botão Equipar ou Guardar, que também serve ao teclado.
- Arrastar um fio até o Brasa troca o primeiro fio rompido. O Brasa não sai do braço.
- A ordem da mochila fica em `gear.bag`. Partidas antigas recebem a lista ao abrir o inventário.

## Pátio de carga (primeira versão)

Chega-se pela placa oeste da estação, depois de ler o registro. Depois da primeira visita, uma placa na rota 07 leva direto.

1. Jade reconhece o chip e entrega o injetor de óleo.
2. A barricada molhada só queima com óleo e chama.
3. O Guindaste guarda o rádio. Ele quase não sente fogo, a não ser sobre óleo queimando.
4. O rádio guarda o sinal das 3h07 e a mensagem da Nara. Jade explica e aponta a clínica da fronteira.

| Monstro | Comportamento | Como lidar |
| --- | --- | --- |
| Ímã | Puxa o viajante e dá choque de perto. | Correr para longe ou queimar antes. Óleo no chão não o alcança. |
| Empilhadeira | Avisa, avança e fica travada. | Desviar e atacar enquanto está travada. |
| Guindaste | Marca um círculo e solta a garra. | Sair do círculo, espalhar óleo e acender. |

**Propostas de história a confirmar:** os nomes Jade e Seu Tonho, as 3h07, o comando “voltar” vindo do oeste, e a viajante que trocou fio novo por comida, que é a Nara. As falas ficam em `falas.js`.

### Vida, defesa e sucata

- São 100 de vida. Cada peça comum reduz 6% do dano, e o Peitoral 10%. A Blindagem reduz 30% e os outros módulos 3%.
- A vida volta devagar após 8 segundos sem golpe e rápido junto da fogueira. O kit recupera 50.
- Ao cair, o viajante volta à entrada do lugar com a vida cheia e sem perder nada.
- Monstros e carcaças dão sucata, o dinheiro do Seu Tonho. Preços em `GOODS`, recompensas em `worth` e danos em `harm`.
- Na rota 07 nada tira vida por enquanto.

### Fonte Brasa

Fonte original do jogo, de cantos cortados como chapa de metal. Cobre o português, números de largura igual e os símbolos da interface (♥ ✚ ◆ ▶ ◀ → ✓).

- Use `Brasa,system-ui` no CSS e nos textos do canvas. Até o peso 599 vale a normal; a partir de 600, a forte.
- Para mudar ou criar uma letra, edite o esqueleto em `fonte/gerar.py` e rode o script. Um caractere que não existe na fonte aparece com a letra do aparelho.

## Abertura e prólogo (primeira versão, proposta)

Uma partida nova começa pela abertura, passa pela noite na oficina e chega à estrada onze noites depois, onde o bilhete da Nara explica o Brasa. Quem já tinha progresso não passa por isso. **Mapa → Rever a abertura** mostra os quadros de novo.

**Cânone proposto**

- O viajante cresceu na Oficina da Represa com a raposa e a irmã mais velha, **Nara**, que trabalhou no complexo do Vale. As máquinas foram quebradas no Dia do Martelo.
- Há três semanas Nara ouviu um chiado no rádio e partiu. Às 3h07 todas as máquinas receberam o comando de voltar. Doze minutos depois, a voz dela disse que parou na clínica da fronteira.
- O Brasa na estrada, o fio emendado e a viajante de quem Tonho fala são rastros dela.
- **Jade** operava o rádio do pátio e ficou porque ele alcança a costa, para onde o filho embarcou. Foi ela quem fechou a passagem.
- **Seu Tonho** é mascate, puxa o próprio carrinho e ficou preso do lado de cá.

**Como funciona**

- `story.home` guarda a etapa (0 a 4). `story.begun` marca o fim do prólogo, `story.letter` o bilhete lido e `story.armed` o braço já vestido.
- No quintal não há dano. Ser visto leva ao último ponto seguro (`CHECK`). As estrelas de giz marcam esconderijos (`hideSpots`). Alcance e abertura da visão ficam no topo de `vigias.js`.
- Objetos da oficina usam o prefixo `h:` e os do acampamento `c:`. `swap()` lista as trocas de imagem de cada etapa. Se mudar o tamanho de um objeto em `casa3d.js`, atualize `SIZE` em `casa.js`.
- Ao recarregar, o jogo volta ao último lugar visitado (`story.place`), já com o Brasa.
- O viajante não tem gênero marcado nos textos.

## Vila do Farol: simulação de defesa online (protótipo)

Testa como seria o jogo com muitos jogadores. **Não há rede:** os oito jogadores são simulados e estão identificados como simulação. Chega-se pela placa no pátio, depois de conhecer a Jade.

- **Guerra constante:** batedores rondam o tempo todo. A cada 100 segundos, ou ao tocar o sino, vêm três ondas.
- **Coordenação:** cada onda pede uma ordem (portão, torretas ou gigante; teclas 1, 2 e 3). Com a certa, o grupo espera na muralha e combina água, gelo, fogo e raio. Sem ordem, cada um luta por si.
- **Torretas e portão** quebram e podem ser consertados pelos mecânicos ou pelo viajante. Chegar perto de quem caiu ajuda a levantar.
- **IAs aliadas:** Dona Porta, Gota e Ferrinho, máquinas que não foram corrompidas.
- **Derrota:** o farol apaga, as IAs aliadas são corrompidas e três antenas inimigas surgem. Destruí-las devolve a vila.

O equilíbrio fica em `TUNE`, `MOBS`, `ROLES` e `WAVES`. `guerra.js` roda em node, e simular dezenas de batalhas antes de mudar números é o jeito certo de conferir. Referência em 24 batalhas sem o viajante: ordem certa vence todas, ordem errada vence cerca de um quarto, sem ordem não vence nenhuma.

**Para virar NPCs:** os jogadores estão em `ROSTER` (nome, papel, nível) e a aparência em `LOOK`, no `vila.js`. Basta trocar nomes e falas.

**A definir:** se a derrota deve durar entre visitas e afetar outras regiões. Hoje a batalha recomeça ao recarregar.

## Tática das máquinas

A rede compartilhada escolhe avançar, contornar pela esquerda ou direita e recuar. Cada máquina em contato decide até cinco vezes por segundo. A vida do alvo, o dano recente, a distância, o estado da arma, a água, o alcance e os aliados nos dois lados influenciam a decisão. O alvo com até 20% de vida ganha prioridade quando o ataque está pronto. Uma máquina ferida pode ceder espaço por 0,65 s. As outras próximas cobrem a retirada e a primeira volta à ofensiva por pelo menos 2 s. A mira e os ataques em andamento mantêm seus avisos e tempos originais.

A Sucatinha do tutorial e os vigias furtivos continuam com a lógica original. Na Vila, a missão de derrubar estruturas e a prioridade dos escudos continuam valendo. A rede orienta a movimentação no combate contra personagens.

### Peças e fusão

Depois da destruição, uma engrenagem e uma bobina identificam um conjunto de peças. O viajante mantém a recompensa pelas próprias eliminações. Duelos entre máquinas não pagam sucata ao viajante. As peças duram até a troca ou reinicialização do cenário ou o fim do cerco. Na vila, o limite é de 96 conjuntos simultâneos.

Uma máquina reserva o conjunto, aproxima-se e precisa ficar parada. Dano ou congelamento cancela a absorção e libera as peças. O indicador mostra o tempo restante. O número ao lado do tamanho mostra o desconto no dano recebido. A cada fusão a vida máxima dobra e a máquina se cura por completo.

| Fusões | Segundos para a última | Vida máxima | Tamanho | Redução |
|---|---:|---:|---:|---:|
| 1 | 1 | 2× | 1,8× | 10% |
| 2 | 2 | 4× | 2,6× | 20% |
| 3 | 4 | 8× | 3,4× | 30% |
| 4 | 8 | 16× | 4,2× | 40% |
| 5 | 16 | 32× | 5× | 50% |

Os duelos podem começar antes do contato, com pelo menos duas outras máquinas próximas. Cada participante entra em até um duelo por vida. A aproximação do jogador pode fazer os dois desistirem. Os chefes ficam fora dos duelos. Na Vila, as máquinas só iniciam duelos na aproximação pelo oeste durante a calmaria ou o aviso. Durante o cerco ainda podem recolher peças. O tamanho altera a aparência e a área atingida pelas armas. A navegação usa o raio original para preservar as passagens.

### Modelo e testes

A política de movimento tem 8.090 parâmetros. Os 1.910 restantes são do codificador PCA (10 → 8), do preditor condicionado à ação (10 → 95 → 8) e da avaliação linear. O experimento se inspira na JEPA. O codificador é ajustado antes do preditor e fica fixo. Dois futuros sintéticos por estado simulam continuar a luta ou buscar uma peça. O modelo aprende a prever a representação do futuro. Uma função de valor orienta a escolha e as regras de segurança limitam duelos, reservas e interrupções. Não há aprendizado durante a partida.

- Rode `node teste-fusao.mjs` nesta pasta com Node 24. O teste cobre as duas regiões, a Vila, as cinco etapas, interrupções, reserva exclusiva, restauração da vida e o limite.
- Rode `python treinar.py` com NumPy e scikit-learn para gerar `pesos-fusao.js`. São 40 mil exemplos de imitação e 32 mil pares de futuros para treino, com 5 mil e 4 mil casos de validação, respectivamente.
- A versão anterior continua em `tatica.js` e `pesos.js` para comparação. O código de combate usa `mente.js`. A política anterior pode ser testada com `node teste-tatica.mjs`.
