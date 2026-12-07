-- v1.8.0: fixed search_path on the remaining helper functions (Supabase security advisor 0011)
alter function public.tclass_of(integer, integer) set search_path = '';
alter function private.valid_tc(integer, integer) set search_path = '';
alter function private.me() set search_path = '';
alter function private.fold_name(text) set search_path = '';
