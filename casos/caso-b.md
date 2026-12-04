# Caso B — saque "Falhou", mas estornado

> Desejável (não obrigatório). Reproduzido conceitualmente a partir dos dados
> fictícios do `CASOS.md`; no simulador o fluxo análogo é
> `POST /withdrawals` com o provedor em modo `timeout`, seguido do `check`.

## O que sei (fatos dos dados)

- 14:20:01 — saque `W-2001` criado, `valor=48000`, `status=PROCESSANDO`.
- 14:20:08 — chamada ao provedor respondeu **timeout (504) após 6,8 s**.
- 14:20:08 — o sistema marcou `W-2001` como `FALHOU` com motivo
  "erro do provedor".
- 14:20:09 — o saldo do produtor foi estornado em 48000.
- 15:40:30 — consulta ao provedor pela idempotency key `W-2001` →
  `status=CONCLUÍDO` (o provedor **executou** o saque).

## O que suponho (hipótese)

- **H1 (confirmada pelos dados):** o provedor **recebeu e concluiu** o saque,
  mas a resposta não chegou a tempo (timeout). O gateway, sem saber o
  desfecho, tratou como falha e estornou o saldo — decisão correta de
  consistência (não creditar duas vezes), com efeito colateral: o produtor
  tem o dinheiro **e** o saldo de volta.
- **H2:** o produtor confunde "Falhou" com "estorno" — ele vê os dois
  movimentos e acha que houve cobrança dupla.

## O que preciso confirmar

1. O saque `W-2001` está mesmo `CONCLUÍDO` no provedor (consulta por
   idempotency key — já feita às 15:40:30).
2. O pagamento caiu na conta do produtor (extrato dele confirma — ele mesmo
   disse que o banco recebeu).
3. Houve **outra** tentativa de saque duplicada depois disso?

## O que isso significa para o produtor

- O dinheiro **saiu uma vez só** (o provedor executou `W-2001`). O estorno do
  saldo é **interno à plataforma** — não é um segundo pagamento.
- Na prática: ele recebeu o saque **e** o valor voltou para o saldo
  disponível. Ele pode gastar o saldo de novo, o que cria exposure para a
  plataforma.

## Risco para a plataforma

- **Dupla liquidez:** o produtor tem o dinheiro no banco + saldo na conta.
  Se sacar de novo, a plataforma paga duas vezes. É perda financeira direta
  e depende de ele "devolver" — que não é automático.

## Resposta ao produtor

> Oi, Rafa! Olhei o seu saque de R$ 480,00 e a situação é esta: a
> transferência foi **executada pelo banco** (por isso o dinheiro chegou),
> mas a nossa confirmação não voltou a tempo, então o sistema entendeu como
> falhou e devolveu o valor para o seu saldo. Ou seja: você tem o saque
> concluído **e** o saldo de volta — o valor não foi perdido nem pago em
> dobro pelo banco.
>
> O que preciso da gente agora é ajustar o seu saldo para refletir que o
> saque já saiu, para você não ter o valor duas vezes. Já escalei para o
> time de valores com todos os dados e te confirmo a correção hoje.

## Ticket de escalonamento ao time técnico

```text
[Título] W-2001: timeout no provedor gerou FALHOU + estorno, mas saque CONCLUÍDO

Produtor: Rafa Cursos
Saque: W-2001 · 48000 centavos · criado 14:20:01
Linha do tempo: timeout 504 em 6,8 s (14:20:08) → FALHOU + estorno saldo
(14:20:09) → consulta idempotency key às 15:40:30 = CONCLUÍDO

Risco: dupla liquidez — saldo restaurado + saque executado no provedor.

Pedidos:
1. Débito manual do saldo do produtor (estorno indevido de 48000).
2. Conferir se não houve novo saque com o saldo restaurado.
3. Backlog: em timeout, deixar PROCESSANDO (não FALHOU) e resolver via
   `check` por idempotency key — nunca estornar antes de saber o desfecho
   do provedor.
```
