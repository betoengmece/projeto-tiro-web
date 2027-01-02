// Textos do prólogo (03:07), do cartão, do bilhete da Nara e as conversas revisadas de Jade e Seu Tonho.
// Mesmo formato de script() em gente.js: {lines,set,give,coins,options,<chave>:[...]}. Sem dependência.
// Viajante sem gênero marcado: evite adjetivos com gênero quando falar com ele.

export const falas={
 // ------------------------------------------------------------ prólogo (story.home)
 // Uma entrada por etapa, na ordem de story.home: objetivo (rodapé, até 34 caracteres) e aviso ao entrar.
 etapas:[
  {objetivo:'Pegue a lanterna na mesa',aviso:'Sem luz. A raposa chama baixo.'},
  {objetivo:'Ligue o quadro de força',aviso:'A lanterna acende. Agora, a luz da casa.'},
  {objetivo:'Ouça o rádio',aviso:'A luz voltou. E o rádio ligou sozinho.'},
  {objetivo:'Atravesse o quintal em silêncio',aviso:'As máquinas do quintal acordaram.'},
  {objetivo:'Puxe a alavanca do portão',aviso:'O portão abre. Saia por oeste.'}
 ],
 // Mensagens curtas (say) ao concluir cada etapa.
 msgs:[
  'Lanterna acesa. Agora, o quadro de força.',
  'Luz de volta na casa. O rádio está ligado.',
  'Ouvido. Há um recado preso ao lado do rádio.',
  'Barulho no quintal. Ande devagar, atrás das sucatas.',
  'A alavanca travou, mas cedeu. O portão abriu.'
 ],
 // Ações da raposa: descrição, não fala.
 raposa:[
  'A raposa late baixo, duas vezes, e olha para a mesa.',
  'A raposa encosta o focinho na sua perna e fica parada.',
  'A raposa puxa a barra do seu casaco em direção à porta.',
  'A raposa se deita atrás de uma sucata e fica imóvel.',
  'A raposa para, orelhas em pé, e rosna de leve para o quintal.'
 ],
 // Quatro variações quando uma máquina vê o viajante. Sem perda: volta ao último ponto seguro.
 visto:[
  'Viram você! A raposa puxa pela manga até um lugar seguro.',
  'Uma cabeça virou na sua direção. Recue: a raposa já está puxando.',
  'Luz no rosto. Você voltou ao último ponto seguro, sem perder nada.',
  'Barulho demais, perto demais. A raposa arrastou você de volta.'
 ],
 // Rádio da casa: sinal às 03:07 e a voz de Nara às 03:19.
 radio:[
  'Chiado. Depois, um sinal de três toques.',
  '03:07. Sinal do oeste: VOLTAR. Repetido três vezes.',
  '03:19. Uma voz de mulher, ofegante: “Se alguém ouvir, estou indo atrás do sinal. Parei na clínica da fronteira. Não deixem religar mais nenhuma.”'
 ],
 // Recado preso ao lado do rádio, deixado há três semanas.
 recado:[
  'Um papel preso com fita ao lado do rádio.',
  '“Se este rádio falar, não me espere. Siga a rota 07.”',
  '— Nara'
 ],
 // Cartão de passagem ao fim do prólogo.
 cartao:{
  titulo:'Onze noites depois',
  linhas:['Sem arma, com a raposa ao lado, você seguiu a rota 07 por onze noites.','Na estrada, alguém deixou um braço para quem viesse atrás.']
 },
 // Encontro com o Brasa na estrada e o bilhete da Nara.
 brasa:{
  descricao:'Um braço de fogo encaixado num suporte de chapa, à beira da estrada. Um bilhete preso no cabo.',
  bilhete:['Para quem vier atrás:','Este braço encaixa por fora. O seu corpo não precisa mudar nada.','Continue pela rota 07. Eu vou na frente.','— Nara']
 },
 // Gravação do rádio do pátio (brasa.js usa ao abrir o rádio). A última linha aparece só se o jogador
 // já ouviu a voz da irmã na casa ou na conversa com Jade.
 radioPatio:[
  '03:07:00. Sinal de origem: oeste. Comando curto, repetido três vezes: VOLTAR.',
  '03:07:04. Respostas na costa, no deserto e no norte. Todas as máquinas ao mesmo tempo.',
  '03:19:40. Outra transmissão. Voz de mulher, ofegante: “Se alguém ouvir, estou indo atrás do sinal. Parei na clínica da fronteira. Não deixem religar mais nenhuma.”'
 ],
 radioPatioVoz:'Você conhece essa voz. É a Nara. Ela chegou até a fronteira.',

 // ------------------------------------------------------------ conversas
 // Jade: direta e seca, com afeto escondido. Estados: met, told, radio, path, coins.
 jade(s,serial){
  if(!s.met)return {
   lines:[
    'Não atira! Você é gente. E essa raposa tem mais juízo que nós dois.',
    `Espera. Esse braço… Brasa, número ${serial}. Deixa eu ver o chip.`,
    'Essa gravação é de fábrica. Só o complexo do Vale do Silício marcava assim, e foi lá que a IA saiu de controle.',
    'Na noite em que os rádios ligaram, às 3h07, as máquinas acordaram na costa, no deserto e no norte, todas ao mesmo tempo.',
    'Não foi defeito. Alguma coisa mandou todas voltarem de uma vez. O rádio grande do pátio gravou o chamado, mas um guindaste tomou conta de lá.',
    'A passagem fechou com pneu e madeira molhada. Fui eu que fechei, quando o guindaste acordou do outro lado.',
    'Só fogo não abre. Leve o meu injetor: primeiro o óleo, depois a chama.'
   ],
   set:'met',give:'oil'
  }
  // Depois da gravação de Nara e do encontro na clínica.
  if(s.told)return {
   lines:['A clínica fica depois do portão oeste. Se encontrar quem mandou a segunda mensagem, diga que a Jade ainda escuta.'],
   options:[['Conte de novo o que você sabe','again'],['Por que você fica aqui?','stay'],['Até mais','bye']],
   again:['O chip do seu braço saiu do Vale do Silício, do mesmo complexo da IA.','Às 3h07, um sinal do oeste acordou as máquinas. Depois dele, uma pessoa respondeu e foi atrás.'],
   stay:['O rádio grande é o único do vale que alcança a costa.','Meu filho embarcou para o norte. Se ele mandar notícia, vai ser por aqui.']
  }
  // Gravação copiada do rádio do pátio: dá 25 de sucata e encerra a etapa da Jade.
  if(s.radio)return {
   lines:[
    'Conseguiu a gravação? Toca de novo… aí. São duas vozes diferentes.',
    'A primeira não é voz, é comando. Veio do oeste, e as máquinas obedeceram.',
    'A segunda é de uma mulher. Ouviu o chiado antes de todos e foi atrás do sinal. Parou na clínica da fronteira.',
    'Se ela chegou perto da origem, sabe por que o seu chip ainda funciona. Vá para o oeste.'
   ],
   set:'told',coins:25,
   options:[['Acho que conheço essa voz.','voice'],['Até mais','bye']],
   voice:['Então ela não é só uma voz pra você. Não precisa me contar agora.','Vá para a clínica da fronteira. É onde ela parou.']
  }
  // Ainda sem a gravação. A passagem aberta muda o aviso.
  return {
   lines:[s.path?'A passagem abriu. O guindaste só sente o fogo quando está em cima do óleo queimando. Saia do círculo antes da garra cair.':'Óleo na barricada, depois fogo. De longe, por favor.'],
   options:[['O que você sabe do chip?','again'],['Por que você fica aqui?','stay'],['Até mais','bye']],
   again:['É do complexo do Vale do Silício, de onde saiu a IA. Tudo voltou a ligar na mesma noite, às 3h07.','A resposta está gravada no rádio grande, no fundo do pátio.'],
   stay:['O rádio grande é o único do vale que alcança a costa.','Meu filho embarcou para o norte. Se ele mandar notícia, vai ser por aqui.']
  }
 },
 // Seu Tonho: conversador e esperto. Estados: tonho, radio.
 tonho(s){
  return {
   lines:s.tonho?['Olha só quem voltou! Por aqui isso é raro.','Veio negociar ou só ver se eu ainda estava aqui?']:[
    'Calma, calma. Se fosse máquina, a raposa já teria rosnado.',
    'Seu Tonho. Trinta anos nesta estrada, puxando esta banca. Sucata fina, quase sem ferrugem, é o que eu mais compro.',
    'Aqui o dinheiro é peça: me traga sucata das máquinas que você derrubar.'
   ],
   set:'tonho',
   options:[['Ver mercadorias','shop'],['Ouviu alguma coisa da estrada?','rumor'],['Por que você ainda está aqui?','stuck'],['Até mais','bye']],
   rumor:s.radio?[
    'Dizem que tem um médico na fronteira que troca braço por aço. Não cobra em sucata.',
    'Meu conselho? Pergunte o preço antes de deitar na maca.'
   ]:[
    'Passou uma viajante por aqui, sozinha, indo para o oeste. Trocou fio novinho por comida.',
    'Fio igualzinho ao daquela carcaça da rota 07. Quem emenda robô morto no meio do nada?'
   ],
   stuck:s.crane?['O guindaste caiu, eu ouvi daqui. Agora só me falta acertar essa roda.','Trinta anos de estrada e quem me segura é um parafuso. Vá na frente, eu alcanço.']:s.path?['A passagem abriu, eu vi a fumaça. Mas com aquele guindaste do outro lado, meu carrinho vira sucata.','Derrube o bicho e eu sigo viagem atrás de você.']:[
    'A passagem fechou na noite em que tudo ligou. Eu cheguei na noite seguinte, e desde então não passo.',
    'A Jade me dá abrigo. Eu trago comida e peça. Este carrinho tem roda, só falta a passagem abrir.'
   ]
  }
 }
}
