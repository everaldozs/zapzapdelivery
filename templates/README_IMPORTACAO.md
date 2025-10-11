# Templates de Importação de Produtos

Este diretório contém os templates para importação em lote de produtos no sistema ZapZap Delivery.

## Arquivos Disponíveis

- `template_importacao_produtos.csv` - Template no formato CSV
- `template_importacao_produtos.xml` - Template no formato XML

## Campos Obrigatórios

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `nome_do_produto` | String | ✅ | Nome do produto (máx. 255 caracteres) |
| `preco` | Decimal | ✅ | Preço do produto (formato: 00.00) |
| `estoque` | Integer | ✅ | Quantidade em estoque |
| `estoque_minimo` | Integer | ✅ | Estoque mínimo para alerta |
| `ativo` | Boolean | ✅ | Status do produto (true/false) |

## Campos Opcionais

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `descricao` | String | Descrição detalhada do produto |
| `categoria` | String | Categoria do produto |
| `url_da_imagem` | String | URL da imagem do produto |

## Formato CSV

### Estrutura
```csv
nome_do_produto,descricao,preco,estoque,estoque_minimo,categoria,ativo,url_da_imagem
```

### Regras Importantes
- Use aspas duplas para campos com vírgulas ou quebras de linha
- Valores booleanos: `true` ou `false`
- Preços no formato decimal: `25.90`
- Não deixe linhas em branco
- Primeira linha deve conter os cabeçalhos

### Exemplo
```csv
"X-Burger Clássico","Hambúrguer artesanal",25.90,50,10,"Hambúrguers",true,"https://exemplo.com/imagem.jpg"
```

## Formato XML

### Estrutura
```xml
<?xml version="1.0" encoding="UTF-8"?>
<produtos>
  <produto>
    <nome_do_produto>Nome do Produto</nome_do_produto>
    <descricao>Descrição do produto</descricao>
    <preco>25.90</preco>
    <estoque>50</estoque>
    <estoque_minimo>10</estoque_minimo>
    <categoria>Categoria</categoria>
    <ativo>true</ativo>
    <url_da_imagem>https://exemplo.com/imagem.jpg</url_da_imagem>
  </produto>
</produtos>
```

### Regras Importantes
- Mantenha a estrutura XML válida
- Use encoding UTF-8
- Valores booleanos: `true` ou `false`
- Campos vazios podem ser deixados como `<campo></campo>`

## Validações do Sistema

O sistema validará:

1. **Campos obrigatórios**: Todos os campos marcados como obrigatórios devem estar preenchidos
2. **Tipos de dados**: Preços devem ser numéricos, estoque deve ser inteiro
3. **Duplicatas**: Não será permitido importar produtos com nomes duplicados no mesmo estabelecimento
4. **Limites**: Nome do produto não pode exceder 255 caracteres
5. **URLs**: URLs de imagem devem ser válidas (opcional)

## Como Usar

1. Baixe o template desejado (CSV ou XML)
2. Preencha com os dados dos seus produtos
3. Faça upload através da interface do sistema
4. Aguarde o processamento e verifique os resultados

## Tratamento de Erros

Durante a importação, o sistema:
- Validará cada linha/produto individualmente
- Continuará processando mesmo se alguns produtos falharem
- Fornecerá relatório detalhado dos sucessos e falhas
- Não importará produtos duplicados

## Dicas

- Teste primeiro com poucos produtos
- Mantenha backup dos seus dados
- Verifique se as categorias já existem no sistema
- URLs de imagem devem ser acessíveis publicamente
- Use nomes descritivos e únicos para os produtos