-- 2026-11-30 — "Sincronizar com o banco agora" (pedido do dono, 30/Nov/2026).
-- O botão do app pede uma rodada do robô da família. Não chama o GitHub daqui: só marca "dados pendentes" no despertador
-- da plataforma (sol_processadores, solverone-app 2026-11-28); o despertador (a cada 2 min) dá a partida, respeitando o
-- intervalo mínimo dele (20 min). Nenhum dado financeiro passa por aqui: só data e contagem.
-- Quem pode: quem vê tudo da família (money_vejo_tudo) e só se a família tem um robô autorizado (money_robos).
-- Limite (custo zero no GitHub Free): 1 pedido a cada 20 min e no máximo 10 por dia (dia de Brasília) por família.
-- Reaplicável. Desfazer: supabase/undo/2026-11-30-moneytrio-sincronizar-desfazer.sql

create table if not exists public.money_sincronizar (
  grupo_id  uuid primary key references public.sol_grupos(id),
  dia       date not null,
  n         int  not null default 0,
  ultimo    timestamptz
);
alter table public.money_sincronizar enable row level security;
revoke all on public.money_sincronizar from public, anon, authenticated;
grant select, insert, update on public.money_sincronizar to service_role;

create or replace function public.money_sincronizar_agora(p_grupo uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_s public.money_sincronizar;
  v_n int;
begin
  if (select auth.uid()) is null or not public.money_vejo_tudo(p_grupo) then
    raise exception 'Só quem vê tudo da família pode sincronizar.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.money_robos r where r.grupo_id = p_grupo and r.desligado_em is null) then
    return jsonb_build_object('ok', false, 'motivo', 'sem-robo');
  end if;
  select * into v_s from public.money_sincronizar s where s.grupo_id = p_grupo for update;
  if found and v_s.ultimo is not null and now() - v_s.ultimo < interval '20 minutes' then
    return jsonb_build_object('ok', false, 'motivo', 'cedo', 'proxima', v_s.ultimo + interval '20 minutes');
  end if;
  v_n := case when found and v_s.dia = v_hoje then v_s.n else 0 end;
  if v_n >= 10 then
    return jsonb_build_object('ok', false, 'motivo', 'limite-dia');
  end if;
  insert into public.money_sincronizar (grupo_id, dia, n, ultimo) values (p_grupo, v_hoje, v_n + 1, now())
  on conflict (grupo_id) do update set dia = excluded.dia, n = excluded.n, ultimo = excluded.ultimo;
  update public.sol_processadores p set dados_pendentes = true
   where p.app = 'moneytrio' and p.ativo and (p.grupo_id is null or p.grupo_id = p_grupo);
  return jsonb_build_object('ok', true, 'hoje', v_n + 1);
end $$;
revoke all on function public.money_sincronizar_agora(uuid) from public, anon;
grant execute on function public.money_sincronizar_agora(uuid) to authenticated;
