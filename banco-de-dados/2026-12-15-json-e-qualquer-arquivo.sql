-- ---------- JSON em todas as categorias + opção "Qualquer arquivo" ----------
update categorias
   set tipos_arquivo_aceitos = array_append(tipos_arquivo_aceitos, 'JSON')
 where not ('JSON' = any (tipos_arquivo_aceitos))
   and not ('*' = any (tipos_arquivo_aceitos));

alter table categorias alter column tipos_arquivo_aceitos set default array['PDF','JSON'];

create or replace function validar_arquivo_documento()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tipos_aceitos text[];
  v_tamanho_maximo_mb integer;
begin
  select c.tipos_arquivo_aceitos, c.tamanho_maximo_mb
    into v_tipos_aceitos, v_tamanho_maximo_mb
  from documentos d
  join categorias c on c.id = d.categoria_id
  where d.id = new.documento_id;

  -- Programas e scripts são recusados em qualquer categoria. Olha o tipo
  -- informado e também o final do nome do arquivo.
  if upper(new.tipo_arquivo) = any (array['EXE','BAT','CMD','COM','SCR','MSI','PS1','VBS','JS','MJS','JAR','HTML','HTM','SVG','LNK','REG','HTA','WSF','APK','DLL','SH'])
     or coalesce(new.nome_original, '') ~* '\.(exe|bat|cmd|com|scr|msi|ps1|vbs|js|mjs|jar|html|htm|svg|lnk|reg|hta|wsf|apk|dll|sh)$' then
    raise exception 'Este tipo de arquivo não é aceito por segurança.';
  end if;

  if v_tipos_aceitos is not null and array_length(v_tipos_aceitos, 1) > 0
     and not ('*' = any (v_tipos_aceitos))
     and upper(new.tipo_arquivo) <> all (v_tipos_aceitos) then
    raise exception 'Tipo de arquivo "%" não é aceito nesta categoria.', new.tipo_arquivo;
  end if;

  if new.tamanho_bytes is not null and v_tamanho_maximo_mb is not null
     and new.tamanho_bytes > (v_tamanho_maximo_mb::bigint * 1024 * 1024) then
    raise exception 'Arquivo maior que o permitido nesta categoria (máx. % MB).', v_tamanho_maximo_mb;
  end if;

  return new;
end;
$$;
