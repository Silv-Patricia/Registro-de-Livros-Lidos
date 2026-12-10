<div align="center">
  <h1>📚 Meus Livros</h1>
  <p>
    Aplicação web para registro e gerenciamento pessoal de leituras, permitindo cadastrar livros automaticamente pelo <strong>ISBN</strong>, organizar entre <strong>Lidos</strong> e <strong>Quero ler</strong> e personalizar capas.
  </p>

  <p>
    <a href="https://meus-livros-lidos.infinityfree.io/" target="_blank">
      <img src="https://img.shields.io/badge/Acessar_Site_Online-InfinityFree-5A29E4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Acessar site online" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
    <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
    <img src="https://img.shields.io/badge/PHP_%2B_PDO-777BB4?style=flat-square&logo=php&logoColor=white" alt="PHP e PDO" />
    <img src="https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL" />
    <img src="https://img.shields.io/badge/Firebase_Auth-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase Authentication" />
    <img src="https://img.shields.io/badge/Google_Books_API-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Books API" />
  </p>
</div>

<hr />

<h2>📸 Capturas de Tela</h2>

<table align="center">
  <tr>
    <td align="center" width="50%">
      <img src="assets/Screenshots/Tela_Login.png" alt="Tela de Login com Google" width="100%" />
      <br />
      <strong>Tela de Login (<code>index.html</code>)</strong>
      <br />
      <sub>Autenticação com conta Google via Firebase Authentication</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/Screenshots/Tela_Cadastro.png" alt="Tela de Cadastro por ISBN" width="100%" />
      <br />
      <strong>Cadastro por ISBN (<code>cadastro.html</code>)</strong>
      <br />
      <sub>Busca automática via Google Books API e seleção de status</sub>
    </td>
  </tr>
 <tr>
    <td align="center" colspan="2">
      <img src="assets/Screenshots/Meus_Livros1.png" alt="Tela Meus Livros - Parte 1" width="75%" />
      <br />
      <img src="assets/Screenshots/Meus_Livros2.png" alt="Tela Meus Livros - Parte 2" width="75%" />
      <br />
      <strong>Meus Livros (<code>meuslivros.html</code>)</strong>
      <br />
      <sub>Estante pessoal com filtros assíncronos (Todos, Lidos e Quero ler)</sub>
    </td>
  </tr>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="assets/Screenshots/Editar.png" alt="Tela de Edição de Livro" width="50%" />
      <br />
      <strong>Edição de Livro (<code>editar.html</code>)</strong>
      <br />
      <sub>Alteração de status de leitura e upload de capa personalizada</sub>
    </td>
  </tr>
</table>

<hr />

<h2>✨ Funcionalidades</h2>

<ul>
  <li><strong>Login com Google:</strong> autenticação gerenciada no lado cliente pelo Firebase Authentication, carregando nome e foto de perfil do usuário e controlando a sessão com expiração de 20 minutos no <code>localStorage</code>.</li>
  <li><strong>Cadastro automático por ISBN:</strong> consulta a <em>Google Books API</em> para preencher título, autor, editora, ano de lançamento, sinopse e capa, bloqueando envios antes do carregamento completo e impedindo o cadastro duplicado do mesmo ISBN para o mesmo usuário.</li>
  <li><strong>Estante e filtros dinâmicos:</strong> listagem dos livros vinculados ao usuário logado com filtros (<em>Todos</em>, <em>Lidos</em> e <em>Quero ler</em>) carregados via AJAX sem recarregar a página.</li>
  <li><strong>Edição e upload de capa:</strong> permite alternar o status de leitura e enviar uma nova capa (comprimida em JPEG no navegador antes do envio e salva em <code>uploads/capas/</code> no servidor).</li>
  <li><strong>Exclusão e isolamento por conta:</strong> cada conta Google visualiza, edita e exclui apenas os próprios livros, com verificação de permissão no servidor antes de alterar ou remover registros.</li>
</ul>

<hr />

<h2>🗄️ Arquitetura e Uso de Dois Bancos de Dados</h2>

<p>
  O projeto integra <strong>Firebase</strong> e <strong>MySQL</strong> para aproveitar o ponto forte de cada tecnologia: o Firebase entrega a autenticação via Google pronta e segura no navegador, enquanto o MySQL (banco relacional) garante estrutura fixa, regras de integridade (como <code>ENUM('Lido', 'Quero ler')</code>), filtros eficientes e relacionamento entre o <code>uid</code> do usuário e seus livros.
</p>

<table>
  <thead>
    <tr>
      <th>Tecnologia</th>
      <th>O que armazena</th>
      <th>Papel na aplicação</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Firebase Authentication</strong></td>
      <td>Identidade do usuário (<code>uid</code>, nome, e-mail e foto da conta Google).</td>
      <td>Controla o acesso às páginas e fornece o <code>uid</code> diretamente ao JavaScript no lado cliente (<code>config.js</code> e <code>script.js</code>), sem passar pelo PHP.</td>
    </tr>
    <tr>
      <td><strong>MySQL</strong> (via PHP/PDO)</td>
      <td>Tabela <code>livros</code> (<code>id</code>, <code>user_id</code>, <code>isbn</code>, <code>titulo</code>, <code>autor</code>, <code>ano_lancamento</code>, <code>editora</code>, <code>sinopse</code>, <code>capa_url</code>, <code>status_leitura</code> e data de criação).</td>
      <td>Persiste o catálogo pessoal vinculando cada registro ao <code>user_id</code> vindo do Firebase, garantindo isolamento de dados entre contas.</td>
    </tr>
  </tbody>
</table>

<h3>🔄 Comunicação entre Interface, PHP e Bancos</h3>

<ul>
  <li><strong>Interface (JS) ↔ Firebase:</strong> comunicação direta no navegador usando o SDK do Firebase (<code>signInWithPopup</code> e <code>onAuthStateChanged</code>).</li>
  <li><strong>Interface (JS) ↔ PHP ↔ MySQL:</strong> comunicação assíncrona via <strong>AJAX</strong> com <code>fetch()</code> (<code>GET</code> para listar e buscar livros; <code>POST</code> com JSON para cadastrar e excluir; <code>POST</code> com <code>FormData</code> para editar status e enviar imagem de capa).</li>
  <li><strong>Camada PHP/PDO:</strong> o arquivo <code>api/conexao.php</code> conecta ao MySQL exclusivamente com <strong>PDO</strong>. Todas as consultas utilizam <em>Prepared Statements</em> (<code>prepare</code> e <code>execute</code>) para proteção contra <em>SQL Injection</em> e retornam respostas em <strong>JSON</strong> para atualizar a tela sem recarregar.</li>
</ul>

<hr />

<h2>📁 Estrutura do Projeto</h2>

<details>
  <summary>Clique para expandir a árvore de arquivos</summary>
  <br />
  <pre><code>Registro-de-Livros-Lidos/
├── api/
│   ├── atualizar.php          # Atualiza status de leitura e upload de capa (PDO)
│   ├── buscar_livro.php       # Busca os dados de um livro específico (PDO)
│   ├── cadastrar_livro.php    # Insere um novo livro vinculado ao user_id (PDO)
│   ├── conexao.php            # Conexão com o MySQL utilizando PDO
│   ├── excluir_livro.php      # Remove um livro verificando o user_id (PDO)
│   └── listar_livros.php      # Lista e filtra livros por status de leitura (PDO)
├── assets/
│   ├── Screenshots/           # Capturas de tela utilizadas neste README
│   ├── fundo.jpg              # Imagem de fundo da interface
│   ├── Google.svg             # Ícone do botão de login com Google
│   └── logo.png               # Logotipo da aplicação
├── data/
│   └── banco.sql              # Script SQL de criação do banco de dados e tabela livros
├── uploads/
│   └── capas/                 # Imagens de capas enviadas pelos usuários
├── index.html                 # Tela de login com Google
├── cadastro.html              # Formulário de cadastro de livro por ISBN
├── meuslivros.html            # Listagem e filtros dos livros do usuário
├── editar.html                # Edição de status de leitura e capa
├── style.css                  # Estilização das páginas
├── config.js                  # Inicialização do Firebase e chave da Google Books API
├── script.js                  # Autenticação com Google e controle da sessão
├── telaCadastro.js            # Busca por ISBN (Google Books API) e envio via AJAX
├── meuslivros.js              # Listagem, filtros e exclusão via AJAX
├── editar.js                  # Carregamento, compressão da capa e atualização via AJAX
└── README.md                  # Documentação do projeto</code></pre>
</details>

<hr />
