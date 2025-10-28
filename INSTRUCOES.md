# 🎄 Rifa Natalina - Instruções de Uso e Hospedagem

## 📋 Descrição do Sistema

O **Rifa Natalina** é um sistema web interativo para gerenciar vendas de números de rifa (1 a 200) com interface em tempo real para clientes e painel administrativo para vendedores.

### Funcionalidades Principais

**Para Clientes:**
- Visualização em tempo real da tabela de números
- Indicação visual do status de cada número:
  - 🟢 **Verde**: Número disponível para venda
  - 🟡 **Amarelo**: Número em negociação
  - 🔴 **Vermelho**: Número já vendido
- Estatísticas atualizadas em tempo real (disponíveis, em negociação, vendidos)
- Interface responsiva para desktop e mobile

**Para Vendedores:**
- Acesso protegido por senha: **CasamentoJT**
- Marcar números como em negociação (um clique)
- Confirmar venda ou cancelar negociação (dois cliques)
- **Adicionar informações de comprador** (nome e telefone) ao vender
- **Visualizar informações** clicando com botão direito em números vendidos
- **Voltar números vendidos para disponível** (para corrigir erros)
- **Desvincular automaticamente** informações quando voltar para disponível
- **Gerar relatório em Excel** com todos os dados da rifa
- Painel de controle intuitivo
- Dados persistem automaticamente no navegador

---

## 🚀 Como Hospedar Online

### Opção 1: Google Apps Script (Recomendado para Simplicidade)

1. **Acesse Google Apps Script:**
   - Vá para [script.google.com](https://script.google.com)
   - Clique em "Novo projeto"

2. **Copie o código HTML:**
   - Abra o arquivo `index.html` do seu projeto
   - Copie todo o conteúdo

3. **Cole no Apps Script:**
   - Substitua o conteúdo padrão pelo código HTML
   - Salve o projeto com o nome "Rifa Natalina"

4. **Implante como aplicativo web:**
   - Clique em "Implantar" → "Novo implante"
   - Selecione "Aplicativo web"
   - Execute como: Sua conta
   - Quem tem acesso: Qualquer pessoa
   - Clique em "Implantar"

5. **Compartilhe o link:**
   - Copie a URL fornecida e compartilhe com seus vendedores e clientes

### Opção 2: Netlify (Gratuito e Fácil)

1. **Prepare os arquivos:**
   - Crie uma pasta com o arquivo `index.html`

2. **Acesse Netlify:**
   - Vá para [netlify.com](https://netlify.com)
   - Faça login ou crie uma conta gratuita

3. **Faça o deploy:**
   - Clique em "Add new site" → "Deploy manually"
   - Arraste a pasta com o arquivo HTML
   - Aguarde o deploy ser concluído

4. **Compartilhe o link:**
   - Netlify fornecerá um URL único para seu site

### Opção 3: GitHub Pages (Gratuito)

1. **Crie um repositório no GitHub:**
   - Vá para [github.com](https://github.com)
   - Crie um novo repositório público

2. **Faça upload do arquivo:**
   - Envie o arquivo `index.html` para o repositório

3. **Ative GitHub Pages:**
   - Vá para Settings → Pages
   - Selecione "Deploy from a branch"
   - Escolha a branch "main"
   - Salve

4. **Acesse seu site:**
   - GitHub fornecerá uma URL como `https://seu-usuario.github.io/rifa-natalina`

### Opção 4: Hospedagem Tradicional (cPanel, Hostinger, etc.)

1. **Faça upload do arquivo:**
   - Acesse o painel de controle da sua hospedagem
   - Use o gerenciador de arquivos ou FTP
   - Envie o arquivo `index.html` para a pasta `public_html`

2. **Acesse via navegador:**
   - Digite a URL do seu domínio
   - O site estará pronto para usar

---

## 🔐 Segurança e Dados

### Armazenamento de Dados

Os dados da rifa são armazenados no **localStorage** do navegador. Isso significa:

- ✅ **Vantagens:**
  - Funciona offline
  - Sem necessidade de servidor
  - Dados persistem entre sessões

- ⚠️ **Limitações:**
  - Dados são específicos de cada navegador/dispositivo
  - Se o navegador limpar cache, os dados serão perdidos
  - Não sincroniza automaticamente entre dispositivos

### Recomendações

1. **Faça backup regularmente:**
   - Anote os números vendidos em um caderno ou planilha
   - Tire prints da tela periodicamente

2. **Use o mesmo navegador:**
   - Todos os vendedores devem usar o mesmo navegador/dispositivo
   - Ou use a Opção 5 abaixo para sincronização em nuvem

### Opção 5: Sincronização com Google Sheets (Avançado)

Se precisar sincronizar dados entre múltiplos dispositivos:

1. Crie uma planilha no Google Sheets
2. Use a API do Google Sheets para sincronizar os dados
3. Modifique o arquivo `index.html` para integrar com a planilha

(Solicite ajuda se precisar dessa funcionalidade)

---

## 📱 Como Usar

### Para Clientes

1. **Acesse o link da rifa**
2. **Visualize os números:**
   - 🟢 Verde = Disponível
   - 🟡 Amarelo = Em negociação
   - 🔴 Vermelho = Vendido
3. **Anote o número desejado**
4. **Fale com um vendedor para comprar**

### Para Vendedores

1. **Acesse o link da rifa**
2. **Clique no botão "👨‍💼 Vendedor"**
3. **Digite a senha:** `CasamentoJT`
4. **Clique em "Entrar"**

#### Fluxo de Venda

**Marcar como em negociação:**
- Clique uma vez no número verde
- O número fica amarelo

**Confirmar venda:**
- Clique novamente no número amarelo
- Clique em "Marcar como Vendido"
- O número fica vermelho
- Um modal aparecerá pedindo informações do comprador

**Adicionar informações do comprador:**
- Preencha o campo "Nome do comprador"
- Preencha o campo "Telefone" (formato: (XX) 9XXXX-XXXX)
- Clique em "Salvar Informações"
- Um ícone 👤 aparecerá no número indicando que tem informações

**Visualizar informações do comprador:**
- Clique com botão **direito** do mouse no número vermelho (vendido)
- Selecione a opção "ℹ️ Informações"
- Veja o nome e telefone do comprador

**Voltar número vendido para disponível:**
- Clique com botão **direito** do mouse no número vermelho (vendido)
- Selecione a opção "ℹ️ Informações"
- Clique em "Voltar para Disponível"
- O número volta a ficar verde
- As informações do comprador são automaticamente removidas
- O ícone 👤 desaparece

**Cancelar negociação:**
- Clique novamente no número amarelo
- Clique em "Voltar para Disponível"
- O número volta a ficar verde

**Gerar relatório em Excel:**
- Clique no botão "📊 Gerar Relatório" no canto superior direito
- Um arquivo Excel será baixado automaticamente
- O arquivo contém:
  - **Número:** De 1 a 200
  - **Status:** Disponível, Em Negociação ou Vendido
  - **Nome do Comprador:** Nome da pessoa que comprou (se vendido)
  - **Telefone:** Telefone do comprador (se vendido)
- O arquivo é nomeado com a data: "Rifa_Natalina_DD-MM-YYYY.xlsx"

**Sair do modo vendedor:**
- Clique no botão "Sair" no canto superior direito

---

## 📝 Informações de Comprador

Quando você vende um número, o sistema permite que você registre:

- **Nome do comprador:** Nome completo da pessoa que adquiriu a rifa
- **Telefone:** Número de telefone para contato (formato recomendado: (XX) 9XXXX-XXXX)

Essas informações são essenciais para o sorteio, pois você poderá facilmente identificar o ganhador e entrar em contato.

### Como Usar as Informações

1. **Durante a venda:** Ao marcar como vendido, preencha os dados do comprador
2. **Antes do sorteio:** Clique com botão direito nos números vendidos para ver as informações
3. **Após o sorteio:** Use as informações para entrar em contato com o ganhador

### Segurança das Informações

- As informações são armazenadas **localmente** no navegador
- Apenas vendedores autenticados podem visualizar
- Faça backup regularmente das informações importantes

---

## 🎨 Personalizações

### Alterar a Senha

Abra o arquivo `index.html` e procure por:

```javascript
const VENDOR_PASSWORD = 'CasamentoJT';
```

Substitua `'CasamentoJT'` pela senha desejada.

### Alterar o Título

Procure por:

```html
<h1>🎄 Rifa Natalina! 🎁</h1>
```

Substitua pelo título desejado.

### Alterar o Número de Números

Procure por:

```javascript
const TOTAL_NUMBERS = 200;
```

Substitua `200` pelo número desejado (ex: 100, 500, etc.).

### Indicador Visual de Informações

Os números que têm informações de comprador associadas exibem um ícone **👤** no canto superior direito. Este ícone desaparece automaticamente quando o número volta para disponível.

### Alterar as Cores

Procure pela seção de CSS e modifique os valores de cor:

```css
.number-item.available {
    background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
}

.number-item.negotiation {
    background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
}

.number-item.sold {
    background: linear-gradient(135deg, #f44336 0%, #da190b 100%);
}
```

---

## 🐛 Solução de Problemas

### Os dados desapareceram

**Causa:** O navegador limpou o cache/localStorage

**Solução:**
- Infelizmente, os dados serão perdidos
- Para evitar, use a Opção 5 (Google Sheets) para sincronização em nuvem
- Ou faça backups regulares anotando os números vendidos

### A senha não funciona

**Causa:** Digitação incorreta ou espaços extras

**Solução:**
- Certifique-se de digitar exatamente: `CasamentoJT` (sem espaços)
- Verifique se o Caps Lock está desativado

### Os números não mudam de cor

**Causa:** Navegador desatualizado ou cache

**Solução:**
- Pressione `Ctrl+F5` (ou `Cmd+Shift+R` no Mac) para limpar o cache
- Tente em outro navegador

### Não consigo acessar o site

**Causa:** Problema com a hospedagem

**Solução:**
- Verifique se o link está correto
- Tente acessar em outro navegador
- Contate o provedor de hospedagem

### As informações do comprador desapareceram

**Causa:** O navegador limpou o cache/localStorage ou o número foi revertido para disponível

**Solução:**
- Se o número foi revertido para disponível, as informações são automaticamente removidas (por segurança)
- Faça backup das informações importantes antes de revertê-las
- Use a Opção 5 (Google Sheets) para sincronização em nuvem

---

## 📊 Estatísticas

O sistema mostra em tempo real:

- **Disponíveis:** Números que ainda podem ser vendidos
- **Em Negociação:** Números que estão sendo negociados
- **Vendidos:** Números já vendidos

Essas estatísticas são atualizadas automaticamente a cada segundo.

---

## 💡 Dicas

1. **Compartilhe o link em grupos de WhatsApp/Telegram** para que clientes vejam os números disponíveis em tempo real

2. **Use um tablet ou notebook na recepção** para que clientes vejam a tabela enquanto esperam

3. **Faça prints regularmente** para ter um histórico das vendas

4. **Combine com seus vendedores** um sistema de comissão baseado nos números vendidos

5. **Use a senha forte** para evitar que clientes acessem o painel de vendedor

6. **Registre as informações do comprador** imediatamente após a venda para não esquecer

7. **Faça backup das informações** antes de fazer qualquer alteração importante

---

## 📞 Suporte

Se encontrar problemas ou tiver sugestões:

1. Verifique a seção "Solução de Problemas" acima
2. Tente acessar em outro navegador
3. Limpe o cache do navegador
4. Reinicie seu dispositivo

---

## 📄 Licença

Este sistema foi criado para uso pessoal e comercial. Sinta-se livre para modificar e adaptar conforme necessário.

---

**Boa sorte com sua rifa! 🍀🎁**

