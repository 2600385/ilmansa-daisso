-- PC 화면용 자료 표시 (휴대폰 제안 모드에서 안내를 먼저 보여줌)
alter table tools add column if not exists pc_only boolean not null default false;
