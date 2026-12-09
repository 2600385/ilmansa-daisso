-- 내 자료: 담당자가 직접 올리는 개인 자료·연락처 (본인과 관리자만 볼 수 있음)
alter table public.tools add column if not exists owner_id uuid references auth.users(id) on delete cascade;
alter table public.contacts add column if not exists owner_id uuid references auth.users(id) on delete cascade;

create or replace function public.is_office() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and emp_no like 'ofc%');
$$;
grant execute on function public.is_office() to authenticated;
create or replace function public.my_item_count() returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from public.tools where owner_id = (select auth.uid());
$$;
grant execute on function public.my_item_count() to authenticated;

drop policy if exists "로그인한 사람 조회" on public.tools;
create policy "로그인한 사람 조회" on public.tools for select to authenticated
  using ((owner_id is null and (active or public.is_admin())) or owner_id = (select auth.uid()) or public.is_admin());
create policy "내 자료 등록" on public.tools for insert to authenticated
  with check (owner_id = (select auth.uid()) and is_month = false
              and public.my_item_count() < 30);
create policy "내 자료 수정" on public.tools for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()) and is_month = false);
create policy "내 자료 삭제" on public.tools for delete to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "로그인한 사람 조회" on public.contacts;
create policy "로그인한 사람 조회" on public.contacts for select to authenticated
  using (owner_id is null or owner_id = (select auth.uid()) or public.is_admin());
create policy "내 연락처 등록" on public.contacts for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "내 연락처 수정" on public.contacts for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "내 연락처 삭제" on public.contacts for delete to authenticated using (owner_id = (select auth.uid()));

-- 파일: 각자 u/본인ID/ 폴더에만 올리고 지울 수 있음
create policy "내 자료 파일 올리기" on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = 'u'
              and (storage.foldername(name))[2] = (select auth.uid())::text);
create policy "내 자료 파일 삭제" on storage.objects for delete to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = 'u' and (storage.foldername(name))[2] = (select auth.uid())::text);
