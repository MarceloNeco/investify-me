-- Desfaz 2026-11-30-moneytrio-sincronizar.sql (o botão passa a responder erro; nada mais muda).
drop function if exists public.money_sincronizar_agora(uuid);
drop table if exists public.money_sincronizar;
