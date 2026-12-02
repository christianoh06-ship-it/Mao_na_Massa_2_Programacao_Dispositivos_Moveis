# Lavação – Execução de Ordens de Serviço

Aplicação web responsiva para consultar ordens de serviço com status `ABERTA` e atualizar uma ordem para `FECHADA` ou `CANCELADA`. A interface usa Bootstrap, JavaScript, Axios e JSON Server.

## Arquivos

- `db.json`: cópia sem alterações do `lavacao-full.json` fornecido.
- `index.html`, `styles.css` e `app.js`: interface e integração com a API.

## Executar no Windows

1. Instale o [Node.js](https://nodejs.org/) se ainda não estiver instalado.
2. Abra a pasta `lavacao-execucao` no Visual Studio Code.
3. No terminal integrado do VS Code, inicie a API:

   ```powershell
   npx json-server --watch db.json --port 3000
   ```

   Na primeira execução, aceite a instalação temporária do `json-server` se o `npx` perguntar. Mantenha esse terminal aberto. A API ficará em `http://localhost:3000`; as ordens podem ser consultadas em `http://localhost:3000/ordens_servico`.

4. No VS Code, instale a extensão **Live Server** caso ainda não esteja instalada. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.
5. A página deve mostrar as três ordens abertas da base. Use **Atualizar lista** para consultar novamente.
6. Para testar a atualização, escolha **Marcar como FECHADA** ou **Cancelar ordem** e confirme. A ordem sai da lista de abertas após a atualização. O JSON Server grava a alteração em `db.json`.

Use dois terminais: um para o JSON Server e outro, se necessário, para o Live Server. A interface usa bibliotecas CDN; mantenha conexão com a internet durante a execução.

## Conferir a API

Com o servidor ligado, abra `http://localhost:3000/ordens_servico?status=ABERTA` no navegador. Para consultar uma ordem individual, use, por exemplo, `http://localhost:3000/ordens_servico/12`.

## Sobre o status `FECHADA`

O conjunto de dados usa `FECHADA`, `ABERTA` e `CANCELADA`; não há um status literal `CONCLUIDA` ou `REALIZADA`. Por isso o botão envia `FECHADA` como correspondência provável para conclusão. A confirmação no próprio aplicativo explicita essa interpretação. Confirme com o professor se `FECHADA` é o status esperado para uma ordem concluída.

## Relacionamentos exibidos

A ordem aponta para um veículo por `id_veiculo`. O veículo aponta para modelo, cor e cliente. Cada registro de `itens_os` aponta para a ordem por `id_ordem_servico` e para um serviço por `id_servico`. A tela mostra apenas dados presentes nessas relações; se algum vínculo não existir, informa que o registro relacionado não foi encontrado.
