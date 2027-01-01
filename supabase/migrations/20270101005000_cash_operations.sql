create table public.inventory_movements (
  id uuid primary key,
  item_id uuid not null references public.inventory_items(id),
  kind text not null check (kind in ('sale','restock')),
  quantity integer not null check (quantity>0),
  unit_price numeric(10,2),
  actor_id uuid not null references public.admins(user_id),
  occurred_at timestamptz not null default now()
);
alter table public.inventory_movements enable row level security;
revoke all on public.inventory_movements from public,anon,authenticated;
grant select on public.inventory_movements to authenticated;
create policy owner_reads_inventory_movements on public.inventory_movements for select to authenticated
using ((select private.is_gym_admin()));
create index inventory_movements_item_idx on public.inventory_movements(item_id,occurred_at);

create function public.save_inventory_product(p_id uuid,p_sku text,p_name text,p_category text,p_price numeric,p_threshold integer)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_gym_admin() then raise exception 'Owner access required' using errcode='42501'; end if;
  if nullif(btrim(p_name),'') is null or nullif(btrim(p_sku),'') is null or p_price < 0
    or p_price <> round(p_price,2) or p_threshold<0 then
    raise exception 'Enter a SKU, product name, valid price, and threshold' using errcode='22023';
  end if;
  insert into public.inventory_items(id,sku,name,category,stock_qty,unit_cost,selling_price,reorder_level)
  values (p_id,btrim(p_sku),btrim(p_name),p_category,0,0,p_price,p_threshold)
  on conflict (id) do update set sku=excluded.sku,name=excluded.name,category=excluded.category,
    selling_price=excluded.selling_price,reorder_level=excluded.reorder_level,updated_at=now();
  insert into private.operation_audit(actor_id,action,record_id,result)
  values (auth.uid(),'inventory_product',p_id,'saved');
  return p_id;
end;
$$;

create function public.record_inventory_movement(p_id uuid,p_item uuid,p_kind text,p_quantity integer,p_expected_unit_price numeric default null)
returns public.inventory_movements language plpgsql security definer set search_path = '' as $$
declare
  item public.inventory_items;
  movement public.inventory_movements;
begin
  if not private.is_gym_admin() then raise exception 'Owner access required' using errcode='42501'; end if;
  if p_kind is null or p_kind not in ('restock','sale') or p_quantity is null or p_quantity<=0
    or (p_kind='restock' and p_expected_unit_price is not null) then
    raise exception 'Enter a positive quantity and valid movement type' using errcode='22023';
  end if;
  select * into item from public.inventory_items where id=p_item for update;
  if not found then raise exception 'Product not found' using errcode='22023'; end if;
  select * into movement from public.inventory_movements where id=p_id;
  if found then
    if (movement.item_id,movement.kind,movement.quantity,movement.unit_price)
      is distinct from (p_item,p_kind,p_quantity,p_expected_unit_price) then
      raise exception 'This operation ID belongs to a different movement' using errcode='22023';
    end if;
    return movement;
  end if;
  if p_kind='sale' and (item.selling_price<=0 or p_expected_unit_price is distinct from item.selling_price) then
    raise exception 'Refresh the price before collecting cash' using errcode='P0001';
  end if;
  if p_kind='sale' and item.stock_qty<p_quantity then
    raise exception 'Insufficient stock' using errcode='P0001';
  end if;

  insert into public.inventory_movements(id,item_id,kind,quantity,unit_price,actor_id)
  values (p_id,p_item,p_kind,p_quantity,case when p_kind='sale' then item.selling_price end,auth.uid()) returning * into movement;
  update public.inventory_items set stock_qty=stock_qty + case when p_kind='sale' then -p_quantity else p_quantity end,
    updated_at=now() where id=p_item;
  if p_kind='sale' then
    insert into public.finance_transactions(type,category,amount,description,reference_id,recorded_by)
    values ('inflow','merch_sale',item.selling_price*p_quantity,item.name || ' × ' || p_quantity,p_id,auth.uid());
  end if;
  insert into private.operation_audit(actor_id,action,record_id,result)
  values (auth.uid(),'inventory_'||p_kind,p_id,'recorded');
  return movement;
end;
$$;

alter table public.finance_transactions drop constraint finance_transactions_category_check;
alter table public.finance_transactions add constraint finance_transactions_category_check check (category in (
  'membership','merch_sale','personal_training','day_pass','maintenance','free_water','electricity',
  'logistics','inventory_restock','payroll','other','rent','manual_expense'
));

create table public.equipment_items (
  id uuid primary key,
  name text not null,
  zone text not null,
  status text not null default 'operational' check (status in ('operational','maintenance')),
  notice text,
  updated_at timestamptz not null default now(),
  check ((status='maintenance')=(notice is not null))
);
alter table public.equipment_items enable row level security;
revoke all on public.equipment_items from public,anon,authenticated;
grant select on public.equipment_items to authenticated;
create policy read_equipment on public.equipment_items for select to authenticated using (
  (select private.is_gym_admin()) or status='maintenance'
);

create table private.gym_expenses (
  id uuid primary key references public.finance_transactions(id),
  equipment_id uuid references public.equipment_items(id)
);

create function public.save_equipment(p_id uuid,p_name text,p_zone text,p_notice text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  note text := nullif(btrim(p_notice),'');
begin
  if not private.is_gym_admin() then raise exception 'Owner access required' using errcode='42501'; end if;
  if nullif(btrim(p_name),'') is null or nullif(btrim(p_zone),'') is null then
    raise exception 'Enter a machine name and zone' using errcode='22023';
  end if;
  insert into public.equipment_items(id,name,zone,status,notice)
  values (p_id,btrim(p_name),btrim(p_zone),case when note is null then 'operational' else 'maintenance' end,note)
  on conflict (id) do update set name=excluded.name,zone=excluded.zone,status=excluded.status,notice=excluded.notice,updated_at=now();
  insert into private.operation_audit(actor_id,action,record_id,result)
  values (auth.uid(),'equipment_status',p_id,case when note is null then 'operational' else 'maintenance' end);
  return p_id;
end;
$$;

create function public.record_gym_expense(p_id uuid,p_category text,p_description text,p_amount numeric,p_equipment uuid default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  expense public.finance_transactions;
begin
  if not private.is_gym_admin() then raise exception 'Owner access required' using errcode='42501'; end if;
  if p_amount is null or p_amount<=0 or p_amount<>round(p_amount,2) or nullif(btrim(p_description),'') is null
    or p_category is null or p_category not in ('manual_expense','maintenance','rent','electricity','payroll','free_water','logistics','inventory_restock','other')
    or (p_equipment is not null and p_category<>'maintenance') then
    raise exception 'Enter a valid expense description, category and amount' using errcode='22023';
  end if;
  insert into public.finance_transactions(id,type,category,amount,description,reference_id,recorded_by)
  values (p_id,'outflow',p_category,p_amount,btrim(p_description),p_id,auth.uid())
  on conflict (id) do nothing
  returning * into expense;
  if found then
    insert into private.gym_expenses(id,equipment_id) values (p_id,p_equipment);
    insert into private.operation_audit(actor_id,action,record_id,result)
    values (auth.uid(),'expense',p_id,'recorded');
  elsif not exists (
    select 1 from private.gym_expenses x join public.finance_transactions f on f.id=x.id where x.id=p_id
      and x.equipment_id is not distinct from p_equipment and f.category=p_category
      and f.description=btrim(p_description) and f.amount=p_amount
  ) then raise exception 'This operation ID belongs to a different expense' using errcode='22023';
  end if;
  return p_id;
end;
$$;

revoke execute on function public.save_inventory_product(uuid,text,text,text,numeric,integer),
  public.record_inventory_movement(uuid,uuid,text,integer,numeric),public.save_equipment(uuid,text,text,text),
  public.record_gym_expense(uuid,text,text,numeric,uuid) from public,anon,service_role;
grant execute on function public.save_inventory_product(uuid,text,text,text,numeric,integer),
  public.record_inventory_movement(uuid,uuid,text,integer,numeric),public.save_equipment(uuid,text,text,text),
  public.record_gym_expense(uuid,text,text,numeric,uuid) to authenticated;
