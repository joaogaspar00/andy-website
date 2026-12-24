# Gera index.html (PT) e en/index.html (EN) a partir de tools/body.pt.html.
# Para mudar um texto: muda-o em body.pt.html e, se tiver tradução, em EN abaixo.
# Uso: python tools/build.py
import io, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BODY = io.open(os.path.join(ROOT, 'tools', 'body.pt.html'), encoding='utf8').read()
SITE = 'https://andy.joaopsgaspar.pt/'

META = {
    'pt': dict(lang='pt-PT', root='', url=SITE, locale='pt_PT',
               title='Andy — Planeia o teu dia. Delega o resto.',
               desc='O Andy junta a tua agenda, as tuas tarefas e agentes de IA que as fazem por ti, no Windows. Tu decides o quê e quando, e nada fica feito sem o teu OK.',
               lb='Imagem ampliada', close='Fechar'),
    'en': dict(lang='en', root='../', url=SITE + 'en/', locale='en_US',
               title='Andy — Plan your day. Delegate the rest.',
               desc='Andy brings together your calendar, your tasks and AI agents that do them for you, on Windows. You decide what and when, and nothing gets done without your OK.',
               lb='Enlarged image', close='Close'),
}

EN = [
    ('Quero experimentar', 'Get early access'),
    ('aria-label="Idioma"', 'aria-label="Language"'),
    ('aria-label="Exemplos"', 'aria-label="Examples"'),
    ('Acesso antecipado · Windows', 'Early access · Windows'),
    ('Planeia o teu dia. ', 'Plan your day. '),
    ('Delega o resto.', 'Delegate the rest.'),
    ('O Andy junta a tua agenda, as tuas tarefas e agentes de IA que as fazem por ti. Tu decides o quê e quando. Eles fazem o trabalho, ',
     'Andy brings together your calendar, your tasks and AI agents that do them for you. You decide what and when. They do the work, '),
    ('e nada fica feito sem o teu OK.', 'and nothing gets done without your OK.'),
    ('O teu e-mail', 'Your e-mail'),
    ('o.teu@email.com', 'you@email.com'),
    ('Entrar na lista de espera', 'Join the waitlist'),
    ('Sem spam. Avisamos quando houver versão para instalar.', "No spam. We'll let you know when there's a version to install."),
    ('O Andy no ambiente de trabalho do Windows: o Dashboard do dia, uma tarefa onde o agente preparou um plano de formação, e a workbar junto à barra de tarefas',
     "Andy on the Windows desktop: today's Dashboard, a task where the agent prepared a training plan, and the workbar next to the taskbar"),
    ('Para quem tem mais tarefas do que horas: professores, investigadores, freelancers, gestores, engenheiros…',
     'For anyone with more tasks than hours: teachers, researchers, freelancers, managers, engineers…'),
    ('Automatiza o dia a dia, ', 'Automate your everyday work, '),
    ('sem largar o volante.', 'without letting go of the wheel.'),
    ('01 · TU DECIDES', '01 · YOU DECIDE'),
    ('O quê, para quando e com que prioridade.', 'What, by when, and how urgent.'),
    ('Organiza o trabalho em tarefas, por projeto, com data, tags e prioridade. Cada projeto é uma pasta do teu computador, e é aí que o agente vai trabalhar.',
     'Organise your work into tasks, by project, with dates, tags and priorities. Each project is a folder on your computer, and that is where the agent works.'),
    ('Lista de tarefas do Andy: plano da formação, contrato do fornecedor, ficheiros digitalizados, avaliação do trimestre',
     "Andy's task list: training plan, supplier contract, scanned files, quarter review"),
    ('02 · O AGENTE FAZ', '02 · THE AGENT DOES IT'),
    ('Pedes como a um colega. Ele trata do trabalho.', 'Ask like you would ask a colleague. It does the work.'),
    ('Escreves o pedido no chat da tarefa. O agente lê os ficheiros da pasta, procura o que precisa e prepara o resultado. Tu vês cada passo, ao vivo, na Atividade.',
     "You write the request in the task's chat. The agent reads the files in the folder, looks for what it needs and prepares the result. You see every step, live, in Activity."),
    ('Continuas o teu dia enquanto ele trabalha', 'You get on with your day while it works'),
    ('Deixas a próxima mensagem em fila, ou paras a meio', 'Queue your next message, or stop it midway'),
    ('Sabes quanto custou cada conversa', 'You know what each conversation cost'),
    ('Animação: pedes ao agente o plano da formação; ele lê as notas da reunião, procura os materiais e prepara o plano',
     'Animation: you ask the agent for the training plan; it reads the meeting notes, finds the materials and prepares the plan'),
    ('Pedido de autorização: o agente quer escrever plano-formacao.md e mostra o conteúdo completo, com os botões Negar e Permitir',
     'Permission request: the agent wants to write training-plan.md and shows the full content, with Deny and Allow buttons'),
    ('↓ Carregas em Permitir', '↓ You click Allow'),
    ('Resultado: o agente escreveu plano-formacao.md, com a manhã e a tarde organizadas por horas',
     'Result: the agent wrote training-plan.md, with the morning and afternoon laid out hour by hour'),
    ('Ficheiros alterados: plano-formacao.md, mais 10 linhas', 'Changed files: training-plan.md, 10 lines added'),
    ('03 · TU APROVAS', '03 · YOU APPROVE'),
    ('Nada fica feito sem o teu OK.', 'Nothing gets done without your OK.'),
    ('Antes de criar ou alterar um ficheiro, ou de correr um comando, o agente mostra-te exatamente o que vai fazer e espera. Permites ou negas. A decisão é sempre tua.',
     'Before it creates or changes a file, or runs a command, the agent shows you exactly what it will do and waits. You allow or deny. The decision is always yours.'),
    ('Vês o conteúdo completo antes de aprovar', 'See the full content before you approve'),
    ('No fim, a lista do que mudou', 'At the end, a list of what changed'),
    ('Em projetos com git, pode trabalhar numa cópia à parte: só juntas quando quiseres',
     'In git projects it can work on a separate copy: you merge only when you want to'),
    ('Experimenta com outras tarefas.', 'Try it with other tasks.'),
    ('Escolhe uma profissão. Tudo o que se faz com ficheiros no teu computador pode ir para um agente.',
     'Pick a profession. Anything done with files on your computer can go to an agent.'),
    ('Enquanto trabalha, podes escrever a próxima mensagem (fica em fila) ou pará-lo a meio.',
     'While it works, you can write your next message (it waits in a queue) or stop it midway.'),
    ('E o resto do dia, ', 'And the rest of your day, '),
    ('sempre à mão.', 'always at hand.'),
    ('O Andy vive numa barra junto à barra de tarefas do Windows, por cima de tudo. Um clique abre a janela certa.',
     'Andy lives in a bar next to the Windows taskbar, on top of everything. One click opens the right window.'),
    ('CALENDÁRIO', 'CALENDAR'),
    ('O que vem a seguir, sempre à vista.', "What's next, always in sight."),
    ('Mês, semana, dia ou lista, com a agenda do dia escolhido ao lado. O Dashboard mostra-te logo o que é para hoje e amanhã.',
     "Month, week, day or list, with the chosen day's agenda alongside. The Dashboard shows you right away what's on today and tomorrow."),
    ('Animação: o calendário em vista de mês, com a agenda do dia ao lado, e a vista de semana',
     "Animation: the calendar in month view, with the day's agenda alongside, and the week view"),
    ('Animação: o grafo das notas, com as ligações de uma nota em destaque', "Animation: the notes graph, with one note's links highlighted"),
    ('NOTAS', 'NOTES'),
    ('Notas que se ligam entre si.', 'Notes that link to each other.'),
    ('Escreve em markdown, liga ideias com [[ligações]] e organiza com #tags. Procura em tudo, mesmo sem acentos, e vê no grafo como as ideias se ligam.',
     'Write in markdown, connect ideas with [[links]] and organise with #tags. Search everything, and see in the graph how your ideas connect.'),
    ('Animação: pesquisa nas notas, a escrever formacao sem acentos, e filtro por tag', 'Animation: searching the notes, and filtering by tag'),
    ('A nota Plano da formação, com ligações a vermelho, tags a amarelo e a lista de backlinks',
     'The Training plan note, with links in red, tags in yellow and the backlinks list'),
    ('Tarefas, eventos e notas ficam guardados no teu computador. E para quem programa: worktrees isoladas, diff, PR e merge, com git e terminal integrados.',
     'Tasks, events and notes are stored on your computer. And for developers: isolated worktrees, diff, PR and merge, with git and a terminal built in.'),
    ('Qual é a primeira tarefa que passavas a um agente?', 'What is the first task you would hand to an agent?'),
    ('Entra na lista de espera e és dos primeiros a instalar o Andy.', 'Join the waitlist and be among the first to install Andy.'),
    ('Feito em Portugal', 'Made in Portugal'),
    ('Bandeira de Portugal', 'Flag of Portugal'),
    ('Como funciona', 'How it works'),
    ('Experimenta', 'Try it'),
    ('Lista de espera', 'Waitlist'),
]

# Na página PT: na primeira visita, um browser que não aceita português vai para /en/.
# Depois de escolher no seletor PT/EN (guardado em andy.lang) a escolha manda sempre.
REDIRECT = '''  <script>
    (function () {
      try { if (localStorage.getItem('andy.lang')) return; } catch (e) { return; }
      if (/bot|crawl|spider|slurp|preview/i.test(navigator.userAgent)) return;
      var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
      for (var i = 0; i < langs.length; i++) if (/^pt\\b/i.test(langs[i])) return;
      location.replace('en/' + location.hash);
    })();
  </script>
'''


def page(lang):
    m = META[lang]
    body = BODY
    if lang == 'en':
        for pt, en in sorted(EN, key=lambda p: -len(p[0])):
            assert pt in body, 'texto PT não encontrado: ' + pt
            body = body.replace(pt, en)
        text = re.sub(r'<[^>]+>', ' ', body)
        left = re.findall(r'[^\s]*[ãõçáéíóúâêôà][^\s]*', text)
        assert not left, 'ficou português na página EN: %s' % left[:10]
    body = body.replace('{{root}}', m['root']).replace('{{a}}', lang)
    r = m['root']
    return f'''<!doctype html>
<html lang="{m['lang']}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{m['title']}</title>
  <meta name="description" content="{m['desc']}">
  <meta name="theme-color" content="#0b090a">
  <meta name="color-scheme" content="dark">
{REDIRECT if lang == 'pt' else ''}  <link rel="canonical" href="{m['url']}">
  <link rel="alternate" hreflang="pt" href="{SITE}">
  <link rel="alternate" hreflang="en" href="{SITE}en/">
  <link rel="alternate" hreflang="x-default" href="{SITE}en/">
  <meta property="og:title" content="{m['title']}">
  <meta property="og:description" content="{m['desc']}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="{m['url']}">
  <meta property="og:locale" content="{m['locale']}">
  <meta property="og:image" content="{SITE}assets/{lang}/og.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="{r}assets/andy.ico" sizes="any">
  <link rel="apple-touch-icon" href="{r}assets/andy-128.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{r}assets/site.css">
</head>
<body>
{body}
<dialog id="lightbox" aria-label="{m['lb']}">
  <div class="lb-scroll" data-lb-scroll><img alt=""></div>
  <button type="button" class="lb-close" data-lb-close aria-label="{m['close']}">✕</button>
</dialog>
<template id="success-template">
  <div role="status" aria-live="polite" style="border: 1px solid rgba(110,231,183,.3); background: rgba(16,185,129,.08); border-radius: 16px; padding: 24px; text-align: center">
    <p data-title style="margin: 0; font-size: 18px; font-weight: 700; color: #f5f3f4"></p>
    <p data-body style="margin: 6px 0 0; font-size: 14px; line-height: 1.5; color: #bdb6b9"></p>
  </div>
</template>
<script src="{r}assets/site.js"></script>
</body>
</html>
'''


for lang, path in (('pt', 'index.html'), ('en', os.path.join('en', 'index.html'))):
    out = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    io.open(out, 'w', encoding='utf8', newline='\n').write(page(lang))
    print('escrito', path)
