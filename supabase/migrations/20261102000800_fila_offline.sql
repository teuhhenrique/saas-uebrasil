-- Fila offline do celular: cada envio leva um id gerado no aparelho. Se o mesmo envio chegar duas vezes
-- (o sinal caiu antes da resposta), o banco grava uma vez só. Nada de dado pessoal: é só um número aleatório.
alter table public.tarefas add column if not exists id_cliente uuid;
alter table public.visitas add column if not exists id_cliente uuid;
create unique index if not exists tarefas_id_cliente_key on public.tarefas (id_cliente);
create unique index if not exists visitas_id_cliente_key on public.visitas (id_cliente);
