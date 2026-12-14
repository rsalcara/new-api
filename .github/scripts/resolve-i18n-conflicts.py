#!/usr/bin/env python3
"""Resolve conflitos de merge em arquivos de locale (i18n) durante o sync.

Estratégia:
  - web/src/i18n/locales/*.json : união recursiva de chaves (ours + theirs).
      Em choque de valor, o upstream (theirs) prevalece — os arquivos en/zh
      são autoridade do upstream; pt-BR.json só existe no nosso lado.
  - i18n/locales/*.yaml         : união recursiva de chaves (mesma regra).
  - Qualquer outro arquivo      : permanece em conflito (merge será abortado
      e uma issue aberta pelo workflow).

Saída: exit 0 sempre; os conflitos não resolvidos continuam marcados no git.
"""
import json
import os
import subprocess
import sys

# whitelist estrita: nenhum outro caminho é tocado por este script
ALLOWED_DIRS = ("web/src/i18n/locales/", "i18n/locales/")


def is_safe_locale_path(path):
    """Valida o path contra a whitelist, normalizando contra traversal."""
    if "\\" in path or "\x00" in path:
        return False
    if not path.startswith(ALLOWED_DIRS):
        return False
    normalized = os.path.normpath(path)
    if os.path.isabs(normalized) or normalized.startswith(".."):
        return False
    if not normalized.replace("\\", "/").startswith(ALLOWED_DIRS):
        return False
    return os.path.isfile(normalized)


def conflicted_files():
    out = subprocess.run(
        ["git", "diff", "--name-only", "--diff-filter=U"],
        capture_output=True, text=True, check=True,
    ).stdout
    return [line.strip() for line in out.splitlines() if line.strip()]


def stage_version(path, stage):
    """Retorna o conteúdo de um arquivo em um stage do índice de merge."""
    r = subprocess.run(
        ["git", "show", f":{stage}:{path}"],
        capture_output=True, check=False,
    )
    return r.stdout if r.returncode == 0 else None


def union_merge(ours, theirs):
    """União recursiva de dicts; theirs prevalece em choques de valor."""
    if isinstance(ours, dict) and isinstance(theirs, dict):
        merged = dict(ours)
        for k, v in theirs.items():
            merged[k] = union_merge(merged[k], v) if k in merged else v
        return merged
    return theirs


def resolve(path):
    ours_raw = stage_version(path, "2")
    theirs_raw = stage_version(path, "3")
    if ours_raw is None or theirs_raw is None:
        # arquivo adicionado/renomeado em só um lado — sem resolução automática
        return False

    ours = json.loads(ours_raw.decode("utf-8"))
    theirs = json.loads(theirs_raw.decode("utf-8"))
    merged = union_merge(ours, theirs)

    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(merged, f, ensure_ascii=False, indent=4)
        f.write("\n")
    subprocess.run(["git", "add", "--", path], check=True)
    print(f"resolvido (json union): {path}")
    return True


def resolve_yaml(path):
    import yaml  # pyyaml pré-instalado nos runners ubuntu-latest

    ours_raw = stage_version(path, "2")
    theirs_raw = stage_version(path, "3")
    if ours_raw is None or theirs_raw is None:
        return False

    ours = yaml.safe_load(ours_raw.decode("utf-8")) or {}
    theirs = yaml.safe_load(theirs_raw.decode("utf-8")) or {}
    merged = union_merge(ours, theirs)

    with open(path, "w", encoding="utf-8", newline="\n") as f:
        yaml.safe_dump(merged, f, allow_unicode=True, sort_keys=False, width=1000)
    subprocess.run(["git", "add", "--", path], check=True)
    print(f"resolvido (yaml union): {path}")
    return True


def main():
    files = conflicted_files()
    if not files:
        print("nenhum conflito pendente")
        return 0

    unresolved = []
    for path in files:
        if not is_safe_locale_path(path):
            unresolved.append(path)
            print(f"caminho fora da whitelist de locales (manual): {path}")
            continue
        if path.startswith(JSON_DIR):
            if not resolve(path):
                unresolved.append(path)
        elif resolve_yaml(path):
            print(f"resolvido (yaml union): {path}")
        else:
            unresolved.append(path)
            print(f"conflito manual necessário: {path}")

    if unresolved:
        print("NÃO RESOLVIDOS:", ", ".join(unresolved))
    return 0  # o workflow decide falhar com base nos conflitos restantes


if __name__ == "__main__":
    sys.exit(main())
