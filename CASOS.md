# Casos para reproduzir no seu simulador

Todos os dados deste arquivo são **fictícios**.

Reproduza os casos no seu simulador. Para cada caso, mostre na **tela de suporte** a linha do tempo (eventos, tentativas e lançamentos), e crie na pasta `casos/` do seu repositório um arquivo (`caso-a.md`, `caso-b.md`, `caso-c.md`) com:

- **o que sei** (fatos que aparecem nos dados);
- **o que suponho** (marque como hipótese);
- **o que preciso confirmar**;
- **a resposta ao produtor**;
- **o ticket de escalonamento** ao time técnico.

**Mínimo:** casos A e C. **Desejável:** caso B. O caso D é só de escrita.

---

## Caso A: Pix pago e não creditado

A produtora **Loja Ana** escreve:

> "Minha cliente pagou R$ 197,00 por Pix às 10:02 e o pedido continua 'aguardando'. Ela mandou o comprovante."

Dados do sistema (fictícios):

```
10:02:41  PIX recebido do banco     ref=TX-1001  valor=19700  status_banco=CONFIRMADO
10:02:42  TX-1001 criada            status_gateway=PENDENTE
10:03:05  webhook payment.approved  destino=https://lojaana.example/hook  (nenhum envio registrado)
10:09:15  TX-1001 consultada        status_gateway=PENDENTE  (sem mudança)
```

Perguntas:

1. O que provavelmente aconteceu?
2. O que você verifica primeiro?
3. O que responde à produtora?
4. O que escala ao time técnico, e com quais dados?

---

## Caso B: saque "Falhou", mas estornado

O produtor **Rafa Cursos** escreve:

> "Pedi um saque de R$ 480,00. Apareceu 'Falhou' e o valor voltou para o meu saldo em segundos. Meu banco diz que recebeu o dinheiro."

Dados do sistema (fictícios):

```
14:20:01  saque W-2001 criado            valor=48000  status=PROCESSANDO
14:20:08  chamada ao provedor            resposta=timeout (504) após 6,8s
14:20:08  W-2001                         status=FALHOU  motivo="erro do provedor"
14:20:09  estorno ao saldo do produtor   valor=48000
15:40:30  consulta ao provedor por idempotency key W-2001 -> status=CONCLUÍDO
```

Perguntas:

1. Por que o sistema mostrou "Falhou"?
2. O que isso significa para o produtor?
3. Qual é o risco para a plataforma?
4. O que você diz agora ao produtor, e o que escala?

---

## Caso C: webhook não chega

A produtora **Duda Infoprodutos** escreve:

> "Não recebo o aviso de venda aprovada na minha plataforma desde ontem."

Dados do sistema (fictícios):

```
payment.approved  evento=EV-3001  destino=http://duda.example/webhook
  tentativa 1  resposta=301 (Moved Permanently)
  tentativa 2  resposta=301
  tentativa 3  resposta=301  -> desistiu após 3 tentativas
```

Perguntas:

1. Qual é a causa mais provável?
2. O que você pede à produtora?
3. O que é responsabilidade dela e o que é nosso?
4. Como evitar que isso se repita?

---

## Caso D: produtor irritado

Mensagem recebida:

> "Já é a terceira vez que escrevo e ninguém resolve! Meu dinheiro está preso, vocês são uma vergonha, vou denunciar!"

Escreva a resposta que você enviaria. Não é preciso resolver o problema, só mostrar como você conduz a conversa. Este caso não precisa estar no simulador.
