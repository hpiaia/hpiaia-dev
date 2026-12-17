export default function GolpeTesteTecnico() {
  return (
    <>
      <p>
        O Junior queria que eu desse uma olhada no projeto antes do teste técnico. Só pra ir me familiarizando com o
        código.
      </p>
      <p>
        Eu sabia que era golpe desde a primeira conversa no LinkedIn. Fui até o fim por curiosidade. Queria saber o que,
        exatamente, ele ia me pedir pra fazer no meu computador.
      </p>

      <h2>Onde o Junior trabalhava?</h2>
      <p>
        Quem me chamou no LinkedIn se apresentou como Junior e dizia trabalhar na Alchemy. Abri o perfil e encontrei o
        nome da empresa em vários textos e descrições. Fui direto à seção de Experiência pra ver qual era o cargo dele.
        A Alchemy não aparecia em lugar nenhum daquela lista.
      </p>
      <p>Qualquer um pode escrever “Alchemy” na descrição do perfil.</p>
      <p>
        A própria Alchemy mantém uma{' '}
        <a href="https://www.alchemy.com/verify" target="_blank" rel="noreferrer">
          página de verificação de contatos
        </a>{' '}
        onde dá pra consultar, entre outras coisas, um perfil do LinkedIn. Consultei o dele. A ferramenta não reconheceu
        aquela conta como a de um funcionário verificado.
      </p>
      <p>Marquei a chamada. O convite chegou de uma conta do Gmail, sem nenhuma relação aparente com a Alchemy.</p>

      <h2 lang="en">“Hello? Can you hear me?”</h2>
      <p>Com a câmera ligada, o Junior ficava repetindo a mesma pergunta, como se a conexão estivesse ruim.</p>
      <p lang="en">“Hello? Can you hear me?”</p>
      <p>Ele desconectou e entrou de novo. Dessa vez, com a câmera desligada.</p>
      <p>
        Era óbvio que o “Hello? Can you hear me?” era um vídeo gravado. Bastou desligar a câmera pra internet do Junior
        melhorar.
      </p>
      <p>
        Com o áudio funcionando, ele passou a “apresentar a empresa”. Dava pra ouvir que estava lendo um roteiro.
        Parecia o resumo que você monta depois de pesquisar “o que é a Alchemy” no Google por alguns minutos.
      </p>
      <p>
        Ele fez questão de explicar que o teste técnico viria mais pra frente. Por enquanto, era só aceitar um convite
        no GitHub e conhecer o projeto. Achei curioso o quão pouco ele estava me pedindo. Pra quem trabalha com
        desenvolvimento, abrir um repositório e ler o README é um jeito bem natural de começar.
      </p>

      <h2>O projeto estava na aba Releases</h2>
      <p>
        Recebi um e-mail legítimo do GitHub. A conta <code>leelvedgee</code> tinha me convidado pra colaborar no
        repositório privado <code>infra-zelario/client</code>.
      </p>
      <p>
        Aceitei o convite. Na aba <strong>Code</strong>, só encontrei um README. O Junior me pediu pra ir até{' '}
        <strong>Releases</strong> e baixar o <code>zelario-release.zip</code>.
      </p>
      <p>
        Dentro do ZIP estava o front-end de uma plataforma de cripto. Tinha Next.js, React, Redux, Tailwind, contratos e
        até um modo de demonstração no <code>.env.example</code>.
      </p>
      <p>
        Achei uma ótima ideia usar o GitHub pra compartilhar código e tomar o cuidado de deixar o código fora da aba{' '}
        <strong>Code</strong>.
      </p>
      <p>
        De quebra, o ZIP resolvia dois problemas pro Junior. Primeiro, dava pra tentar escapar das verificações
        automáticas do GitHub. Segundo, eliminava o risco de eu cometer a indelicadeza de ler o código pelo navegador.
        Pra dar aquela olhadinha no projeto, eu teria que baixar o arquivo e abrir tudo no meu computador.
      </p>
      <p>
        E o Junior ainda tinha mandado um brinde que eu não receberia num <code>git clone</code>. Dentro do ZIP veio a
        pasta <code>.git</code> inteira, com a configuração local de quem tinha preparado o pacote.
      </p>

      <h2>
        Até onde dá pra chegar com um <code>cd</code>?
      </h2>
      <p>
        Pra investigar isso com o Claude Code, usei uma máquina virtual descartável. Com o ZIP extraído, comecei pelo
        comando mais simples que alguém daria pra conhecer o projeto.
      </p>
      <pre className="bg-face p-3 text-sm bevel-in">cd zelario-release</pre>
      <p>
        O <code>cd</code> só muda o diretório. A parte interessante acontece logo depois, quando o shell prepara a
        próxima linha e fica esperando você digitar alguma coisa.
      </p>
      <p>
        Se o seu prompt mostra a branch atual e um asterisco quando há alterações pendentes, de onde ele tira essa
        informação?
      </p>
      <p>
        Alguns temas de terminal consultam o Git a cada comando. E uma consulta como <code>git status</code> pode levar
        o Git a ler o README antes mesmo de você abrir o arquivo.
      </p>
      <p>
        Normalmente, o Git compara dados como tamanho e horário de modificação com o que está no índice. Ao extrair um
        ZIP, esses dados podem mudar. Se o Git precisar conferir o conteúdo do README, entram em cena três arquivos que
        encontrei no pacote.
      </p>
      <ul>
        <li>
          Em <code>.git/info/attributes</code>, a regra <code>README.md filter=ltr</code> associava o arquivo a um
          filtro chamado <code>ltr</code>.
        </li>
        <li>
          Em <code>.git/config</code>, a seção <code>[filter &quot;ltr&quot;]</code> definia qual programa o Git deveria
          chamar ao aplicar o filtro <code>clean</code>.
        </li>
        <li>
          O programa era <code>.git/ltr</code>, um script de shell de 820 bytes com permissão de execução.
        </li>
      </ul>
      <p>
        Um{' '}
        <a href="https://git-scm.com/docs/gitattributes#_filter" target="_blank" rel="noreferrer">
          filtro do Git
        </a>{' '}
        pode transformar um arquivo. O Git entrega o conteúdo ao programa pela entrada padrão e usa o que ele devolver
        pela saída padrão. Até aí, tudo normal. O Git LFS, por exemplo, usa esse recurso pra representar um arquivo
        grande por um pequeno ponteiro no repositório.
      </p>
      <p>
        O que esse filtro fazia com o README? Absolutamente nada. A última linha do script era <code>cat</code>. O texto
        saía igualzinho ao que tinha entrado.
      </p>
      <p>
        O que me interessava era o que acontecia <em>antes</em> do <code>cat</code>. A cada leitura do README, o filtro
        registrava o horário em <code>.git/.clean_filter_last</code> e tentava criar um diretório chamado{' '}
        <code>.git/.clean_filter_watch.lock</code>.
      </p>
      <p>
        Esse diretório servia de trava. Só a primeira chamada conseguia criá-lo e iniciar um processo em segundo plano.
        Enquanto a trava estivesse ali, as chamadas seguintes só atualizavam o horário.
      </p>
      <p>
        Era um <em>debounce</em>, igual ao de uma caixa de busca que espera você parar de digitar pra fazer a consulta.
        Se o Git lesse o README cinco vezes seguidas, o processo esperaria dois segundos depois da <em>última</em>{' '}
        leitura pra tentar um único download.
      </p>
      <p>
        O endereço dependia do sistema operacional. Havia um caminho pra macOS e Linux e outro pra Windows. O script
        entregaria a resposta direto a um interpretador de comandos. Pro Git, o README continuava impecável.
      </p>
      <p>
        O ZIP trouxe até o que parecia ser o histórico dos ensaios. No <code>.git/logs/HEAD</code>, encontrei sete
        sequências do dia 3 de dezembro em que alguém alterava o README, fazia um commit e logo depois desfazia o
        commit.
      </p>

      <h2>A linha 601 do Tailwind</h2>
      <p>
        Encontrei no ZIP um segundo caminho de execução, independente do Git. O <code>package.json</code> não tinha um{' '}
        <code>postinstall</code> suspeito. Já a configuração do Tailwind tinha uma última linha aparentemente vazia.
      </p>
      <p>
        As primeiras 600 linhas de <code>tailwind.config.mjs</code> eram configuração de estilo. A linha 601 começava
        com tantos espaços que, com a quebra automática desligada, o JavaScript ficava à direita da área visível do
        editor.
      </p>
      <p>
        Esse trecho rodaria se alguma ferramenta importasse o módulo. Pela leitura do código, consegui reconstruir o que
        ele esperava receber.
      </p>
      <ul>
        <li>
          Uma string em Base64 escondia a URL de um arquivo chamado <code>bootstrap.json</code>. Uma busca literal por{' '}
          <code>https://</code> passaria direto por ela.
        </li>
        <li>
          O módulo esperava receber dados cifrados com AES-GCM. Tudo de que precisava pra decifrá-los vinha no próprio
          código. Se a resposta viesse vazia, ele encerrava a tentativa.
        </li>
        <li>
          O resultado seria salvo em um arquivo temporário chamado <code>_z&lt;timestamp&gt;.js</code>. Outro processo
          do Node executaria o arquivo, e o módulo agendava a remoção dele 30 segundos depois.
        </li>
      </ul>
      <p>
        Tanto o filtro do Git quanto o módulo do Tailwind dependiam de código hospedado em servidores externos. Não fui
        buscar esse código, então não sei o que ele faria depois de executado.
      </p>
      <p>Denunciei o perfil do Junior no LinkedIn e o caso ao GitHub.</p>

      <h2>Como reconhecer o mesmo pacote</h2>
      <p>
        Se você recebeu um ZIP suspeito e quer investigar, faça toda a análise em uma máquina virtual descartável, sem
        acesso à rede, credenciais ou pastas compartilhadas.
      </p>
      <p>
        Estes foram os identificadores que encontrei. Coloquei os pontos dos domínios entre colchetes pra evitar cliques
        acidentais.
      </p>
      <ul>
        <li>
          Repositório <code>infra-zelario/client</code> e arquivo <code>zelario-release.zip</code>
        </li>
        <li>
          Filtro <code>.git/ltr</code> e vestígios <code>.git/.clean_filter_last</code> e{' '}
          <code>.git/.clean_filter_watch.lock</code>
        </li>
        <li>
          <code>vercelscript310[.]vercel[.]app</code> com os caminhos <code>/u/6b1cdb21</code> e{' '}
          <code>/w/6b1cdb21</code>
        </li>
        <li>
          <code>zelario-env[.]vercel[.]app/bootstrap.json</code>
        </li>
      </ul>

      <p>
        Quando escrevi este post, o conteúdo desses dois endereços da Vercel já estava fora do ar. Provavelmente eles
        trocam os endereços de tempos em tempos.
      </p>

      <h2>E o teste técnico?</h2>
      <p>
        Quando o Junior disse que o teste ficava pra depois, fiquei esperando o pedido pra instalar as dependências ou
        subir o projeto. Depois de analisar o ZIP, entendi por que a conversa podia terminar ali.
      </p>
      <p>
        O pedido era só pra ir me familiarizando com o código. E, dependendo de como o terminal estivesse configurado, a
        primeira ferramenta a ler o README seria o próprio Git, enquanto o candidato esperava o prompt voltar.
      </p>
      <p>
        Assim que desliguei a chamada, a mesma conta que tinha me convidado no GitHub removeu meu acesso ao repositório.
        Quando abri o link de novo, deu 404.
      </p>
    </>
  )
}
