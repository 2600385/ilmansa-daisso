-- 고침: '내 자료 등록' 규칙이 같은 표를 다시 읽어 무한 반복 오류가 나던 문제
create or replace function public.my_item_count() returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from public.tools where owner_id = (select auth.uid());
$$;
grant execute on function public.my_item_count() to authenticated;
drop policy if exists "내 자료 등록" on public.tools;
create policy "내 자료 등록" on public.tools for insert to authenticated
  with check (owner_id = (select auth.uid()) and is_month = false and public.my_item_count() < 30);
