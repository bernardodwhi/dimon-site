/* Dimon — fichas dos projetos: cada cartaz da hélice e cada linha de Peças abre a ficha do projeto a que pertence.
   A ordem da lista é a ordem das fichas e da seção Peças; Espaço Alma abre a lista (blueprint de 20/12/2026). Nenhum texto daqui vira marcação: tudo entra por textContent. */
(function () {
  'use strict';
  var LISTA = [
    { id: 'espaco-alma', titulo: 'Espaço Alma', categoria: 'Saúde', ano: '2026', capa: 'espaco-alma',
      cartazes: ['espaco-alma'],
      frase: 'O CRM de uma clínica, em aplicativo, desenhado em torno do atendimento dela.',
      desafio: 'Uma clínica cujo atendimento já não cabia em agenda e planilha.',
      feito: 'Um aplicativo para a médica e para os pacientes: cadastro, lista de espera, documentos e um assistente de I.A. que responde dentro dos limites definidos pela clínica.',
      estagio: 'Em teste, antes do uso com pacientes reais.',
      escopo: 'CRM, Aplicativo, I.A. aplicada' },
    { id: 'painel-fibonacci', titulo: 'Painel Fibonacci', categoria: 'Saúde', ano: '2026', capa: 'painel-fibonacci',
      cartazes: ['painel-fibonacci'],
      frase: 'A gestão de uma clínica num só painel: orçamentos, estoque, listas de espera e um Assistente de I.A. dedicado.',
      desafio: 'Reunir num só lugar o que a clínica acompanhava em frentes separadas: os orçamentos, o estoque e as listas de espera.',
      feito: 'Um painel único, com orçamentos, controle de estoque, gestão das listas de espera e um Assistente de I.A. dedicado, dentro da própria plataforma.',
      estagio: 'Em desenvolvimento, com entregas por etapas.',
      escopo: 'Sistema de gestão, I.A. aplicada' },
    { id: 'legal-tape', titulo: 'Legal Tape', categoria: 'Jurídico', ano: '2026', capa: 'legal-tape-audiencia',
      cartazes: ['legal-tape-icone', 'legal-tape-audiencia', 'legal-tape-assinatura', 'legal-tape-papel', 'legal-tape-pontos'],
      frase: 'Do áudio da audiência à transcrição, ao resumo e ao rascunho da peça.',
      desafio: 'Quem atua em audiência precisa saber o que foi dito, por quem e em que minuto. Reouvir horas de gravação consome o tempo da peça.',
      feito: 'Um produto que recebe o áudio e devolve a transcrição com falantes e tempos, o resumo jurídico e um rascunho de peça, sempre sujeito à revisão do advogado. Feito para o português do Brasil, com atenção ao CPC, ao CPP e à CLT.',
      estagio: 'No ar, com planos mensais e créditos. Os pagamentos ainda estão em modo de teste.',
      escopo: 'Produto, Identidade, I.A. aplicada, Web', link: 'https://legaltape.com.br', linkNome: 'legaltape.com.br' },
    { id: 'billie-ipsis', titulo: 'Billie Ipsis', categoria: 'Assistente de I.A.', ano: '2026', capa: 'billie-ipsis',
      cartazes: ['billie-ipsis'],
      frase: 'O assistente do Legal Tape: responde sobre o que foi dito na audiência.',
      desafio: 'Perguntar a um registro de audiência pede resposta presa ao que está gravado, e não ao que apenas soa plausível.',
      feito: 'Um assistente que confirma rito, fase e parte antes de opinar e que não inventa artigo nem jurisprudência.',
      estagio: 'Em uso dentro do Legal Tape.',
      escopo: 'Assistente de I.A., Direito', link: 'https://legaltape.com.br', linkNome: 'legaltape.com.br' },
    { id: 'orbian', titulo: 'Orbian', categoria: 'Saúde', ano: '2026', capa: 'orbian-assinatura',
      cartazes: ['orbian-assinatura', 'orbian-simbolo'],
      frase: 'Assistentes de I.A. para o WhatsApp de médicos e clínicas.',
      desafio: 'A semana tem 168 horas e a recepção cobre cerca de 44. O paciente que escreve à noite fica sem resposta.',
      feito: 'Um assistente desenhado para cada consultório: conduz agenda e convênios, organiza e transfere os casos sensíveis à equipe e não atua em diagnóstico, prescrição ou conduta.',
      estagio: 'Site no ar. Cada projeto começa por um plano escrito, com escopo e limites.',
      escopo: 'Assistente de I.A., WhatsApp, Identidade, Web', link: 'https://orbian.ia.br', linkNome: 'orbian.ia.br' },
    { id: 'pegaso', titulo: 'Pégaso', categoria: 'Equinos', ano: '2026', capa: 'pegaso',
      cartazes: ['pegaso'],
      frase: 'Análise da marcha, pelo tríplice apoio, e da morfologia de cavalos e éguas.',
      desafio: 'A marcha de um animal costuma ser julgada a olho, e o julgamento raramente fica registrado.',
      feito: 'Um aplicativo que analisa a marcha em vídeo, medindo o tríplice apoio, e avalia a morfologia de cavalos e éguas.',
      estagio: 'Em desenvolvimento.',
      escopo: 'Aplicativo, Análise de vídeo, Web' },
    { id: 'bmyguide', titulo: 'B. my Guide', categoria: 'Educação', ano: '2026', capa: 'bmyguide-poster',
      cartazes: ['bmyguide-icone', 'bmyguide-poster'],
      frase: 'Consultoria individual para concursos públicos.',
      desafio: 'Quem estuda para concurso costuma ter conteúdo de sobra e direção de menos.',
      feito: 'Um encontro de 1h30 e, em até 7 dias, três documentos escritos para aquela pessoa: diagnóstico, plano de estudos e cronograma ajustado à rotina. Não é curso, videoaula nem grupo.',
      estagio: 'Site provisório no ar. O agendamento é feito pelo WhatsApp, com o Billie.',
      escopo: 'Serviço, Identidade, Web', link: 'https://bmyguide.pplx.app', linkNome: 'bmyguide.pplx.app' },
    { id: 'billie', titulo: 'Billie', categoria: 'Assistente de I.A.', ano: '2026', capa: 'billie',
      cartazes: ['billie'],
      frase: 'O assistente de agendamento do B. my Guide, no WhatsApp.',
      desafio: 'Marcar um encontro individual pede conversa, horários e regras de remarcação, a qualquer hora do dia.',
      feito: 'Um assistente feito para essa operação: apresenta a consultoria, oferece os horários e agenda o encontro. Ele se apresenta como uma I.A.',
      estagio: 'Em piloto.',
      escopo: 'Assistente de I.A., WhatsApp, Mascote', link: 'https://bmyguide.pplx.app', linkNome: 'bmyguide.pplx.app' },
    { id: 'seu-nome-na-lista', titulo: 'Seu Nome na Lista', categoria: 'Educação', ano: '2026', capa: 'seu-nome-na-lista',
      cartazes: ['seu-nome-na-lista'],
      frase: 'A consultoria para concursos, apresentada a partir do nome de quem estuda.',
      desafio: 'Apresentar uma consultoria séria sem prometer aprovação.',
      feito: 'Uma página em que o visitante digita o próprio nome e vê uma busca simulada, sem que o dado saia do navegador, antes de conhecer a consultoria.',
      estagio: 'Site provisório no ar.',
      escopo: 'Página, Narrativa, Web', link: 'https://seunomenalista.pplx.app', linkNome: 'seunomenalista.pplx.app' },
    { id: 'clair', titulo: 'Clair', categoria: 'Saúde', ano: '2026', capa: 'clair',
      cartazes: ['clair'],
      frase: 'Assistente de I.A. para clínicas, no WhatsApp.',
      desafio: 'Remarcar, confirmar e tirar dúvidas ocupa a recepção e fica sem resposta fora do horário.',
      feito: 'Um assistente da Rebird, projetado para a operação de cada clínica, pela API oficial do WhatsApp, que encaminha a uma pessoa o que foge ao seu escopo.',
      estagio: 'Em desenvolvimento.',
      escopo: 'Assistente de I.A., WhatsApp, Saúde', link: 'https://rebird.ia.br', linkNome: 'rebird.ia.br' }
  ];

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function deCartaz(nome) { for (var i = 0; i < LISTA.length; i++) if (LISTA[i].cartazes.indexOf(nome) >= 0) return i; return -1; }
  function dois(n) { return (n < 10 ? '0' : '') + n; }

  /* opts: onde (elemento que recebe a ficha), imagem(nome) -> endereço, palco (emite o evento «cartaz»),
     gatilhos (botões que abrem a primeira ficha), travar(sim) (prende a rolagem da página) */
  function montar(opts) {
    var onde = opts.onde, raiz = onde.getRootNode ? onde.getRootNode() : document;
    var ficha = el('div', 'ficha'); ficha.hidden = true;
    ficha.setAttribute('role', 'dialog'); ficha.setAttribute('aria-modal', 'true'); ficha.setAttribute('aria-labelledby', 'ficha-t');
    var veu = el('div', 'ficha-veu');
    var figura = el('div', 'ficha-img'), img = el('img'); img.alt = ''; img.decoding = 'async'; figura.appendChild(img);
    var painel = el('div', 'ficha-painel');
    var conta = el('p', 'ficha-conta'), tit = el('h2', 'ficha-t'); tit.id = 'ficha-t';
    var tag = el('p', 'ficha-tag'), frase = el('p', 'ficha-frase'), dl = el('dl', 'ficha-dl');
    var campos = {};
    [['desafio', 'Desafio'], ['feito', 'O que foi feito'], ['estagio', 'Estágio'], ['escopo', 'Escopo'], ['link', 'Endereço']].forEach(function (c) {
      var linha = el('div', 'ficha-linha' + (c[0] === 'escopo' ? ' forte' : '')), dt = el('dt', '', c[1]), dd = el('dd');
      linha.appendChild(dt); linha.appendChild(dd); dl.appendChild(linha); campos[c[0]] = { linha: linha, dd: dd };
    });
    var elo = el('a'); elo.target = '_blank'; elo.rel = 'noopener noreferrer'; campos.link.dd.appendChild(elo);
    var nav = el('div', 'ficha-nav');
    var ant = el('button', 'ficha-bt', '← Anterior'), prox = el('button', 'ficha-bt', 'Próximo →'), fechar = el('button', 'ficha-bt ficha-fechar', 'Fechar ×');
    [ant, prox, fechar].forEach(function (b) { b.type = 'button'; });
    ant.setAttribute('aria-label', 'Projeto anterior'); prox.setAttribute('aria-label', 'Próximo projeto'); fechar.setAttribute('aria-label', 'Fechar a ficha do projeto');
    nav.appendChild(ant); nav.appendChild(prox); nav.appendChild(fechar);
    [conta, tit, tag, frase, dl, nav].forEach(function (x) { painel.appendChild(x); });
    ficha.appendChild(veu); ficha.appendChild(figura); ficha.appendChild(painel); onde.appendChild(ficha);

    var atual = -1, voltar = null;
    function mostrar(i, cartaz) {
      atual = (i + LISTA.length) % LISTA.length;
      var p = LISTA[atual];
      conta.textContent = 'Projeto ' + dois(atual + 1) + ' de ' + dois(LISTA.length);
      tit.textContent = p.titulo; tag.textContent = p.categoria + '  ·  ' + p.ano; frase.textContent = p.frase;
      campos.desafio.dd.textContent = p.desafio; campos.feito.dd.textContent = p.feito;
      campos.estagio.dd.textContent = p.estagio; campos.escopo.dd.textContent = p.escopo;
      campos.link.linha.hidden = !p.link;
      if (p.link) { elo.href = p.link; elo.textContent = p.linkNome; elo.setAttribute('aria-label', 'Abrir ' + p.linkNome + ' em outra aba'); }
      var nome = cartaz && p.cartazes.indexOf(cartaz) >= 0 ? cartaz : p.capa;
      img.src = opts.imagem(nome); img.alt = 'Cartaz do projeto ' + p.titulo;
      painel.scrollTop = 0;
    }
    function abrir(i, cartaz) {
      if (i < 0) return;
      if (ficha.hidden) voltar = raiz.activeElement || null;
      mostrar(i, cartaz); ficha.hidden = false;
      if (opts.travar) opts.travar(true);
      try { fechar.focus({ preventScroll: true }); } catch (_) { fechar.focus(); }
      painel.scrollTop = 0;
    }
    function sair() {
      if (ficha.hidden) return;
      ficha.hidden = true; if (opts.travar) opts.travar(false);
      if (voltar && voltar.focus) { try { voltar.focus(); } catch (_) {} }
      voltar = null;
    }
    ant.addEventListener('click', function () { mostrar(atual - 1); });
    prox.addEventListener('click', function () { mostrar(atual + 1); });
    fechar.addEventListener('click', sair); veu.addEventListener('click', sair); figura.addEventListener('click', sair);
    ficha.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sair(); }
      else if (e.key === 'ArrowRight') mostrar(atual + 1);
      else if (e.key === 'ArrowLeft') mostrar(atual - 1);
      else if (e.key === 'Tab') {
        var f = [ant, prox, fechar]; if (!campos.link.linha.hidden) f.unshift(elo);
        var a = raiz.activeElement, k = f.indexOf(a);
        if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && (k === f.length - 1 || k < 0)) { e.preventDefault(); f[0].focus(); }
      }
    });
    if (opts.palco) opts.palco.addEventListener('cartaz', function (e) { abrir(deCartaz(e.detail && e.detail.nome), e.detail && e.detail.nome); });
    (opts.gatilhos || []).forEach(function (b) { if (b) b.addEventListener('click', function () { abrir(0); }); });
    return { abrir: abrir, fechar: sair, aberta: function () { return !ficha.hidden; } };
  }

  window.DimonProjetos = { lista: LISTA, deCartaz: deCartaz, montar: montar };
})();
