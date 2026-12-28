#!/usr/bin/env bash
# Põe no ar ou atualiza https://www.bradbot.site/darin. Pode rodar quantas vezes quiser.
# Só mexe na stack "darincell" e nas imagens "darin-cell".
set -euo pipefail

STACK=darincell
SERVICO=darincell_darincell
REPO_IMG=darin-cell
ENDERECO=https://www.bradbot.site/darin
para() { echo "PAROU: $*" >&2; exit 1; }

# Tudo dentro de uma função: o git pode trocar este arquivo enquanto ele roda.
principal() {
  cd "$(dirname "$(readlink -f "$0")")/.."

  if [ "${1:-}" != "--ja-baixou" ]; then
    echo "==> Baixando a versão nova do GitHub"
    git fetch --quiet origin main || para "não consegui baixar do GitHub. Nada foi mudado no ar."
    git merge --quiet --ff-only FETCH_HEAD || para "há arquivos mudados à mão em $PWD. Nada foi mudado no ar."
    exec bash deploy/subir.sh --ja-baixou
  fi

  echo "==> Conferindo a VPS"
  [ "$(docker info -f '{{.Swarm.ControlAvailable}}')" = true ] || para "este Docker não é um manager do Swarm."
  [ "$(docker network inspect public -f '{{.Driver}}/{{.Scope}}' 2>/dev/null)" = overlay/swarm ] || para "não achei a rede \"public\" do Swarm."
  local s outros=""
  for s in $(docker service ls -q); do
    outros+="$(docker service inspect "$s" -f '{{.Spec.Name}}{{range $k, $v := .Spec.Labels}} {{$k}}={{$v}}{{end}}' | tr '\n' ' ')"$'\n'
  done
  outros="$(printf '%s' "$outros" | awk -v eu="$SERVICO" '$1 != eu')"
  if grep -qE "traefik\.http\.(routers|services)\.${STACK}(-www)?\.|bradbot\.site.*Path(Prefix)?\(\`/(darin)/?\`\)" <<< "$outros"; then
    grep -E "(routers|services)\.${STACK}|/darin" <<< "$outros" | awk '{print "    " $1}' >&2 || true
    para "outro sistema já usa este nome ou este endereço. Nada foi mudado."
  fi

  local versao
  versao="$(git rev-parse --short HEAD)-$(date +%Y%m%d-%H%M%S)"
  # Nome novo a cada vez: é isso que obriga o Swarm a trocar o container.
  export IMAGEM="$REPO_IMG:$versao" NO_ID
  NO_ID="$(docker info -f '{{.Swarm.NodeID}}')"

  echo "==> Montando a imagem $IMAGEM"
  docker build --quiet --build-arg VERSAO="$versao" -t "$IMAGEM" . >/dev/null

  echo "==> Trocando o container"
  docker stack deploy --resolve-image never -c deploy/stack.yml "$STACK"

  local i estado no_ar=""
  for i in $(seq 60); do
    estado="$(docker service inspect "$SERVICO" -f '{{if .UpdateStatus}}{{.UpdateStatus.State}}{{end}}')"
    case "$estado" in rollback*|paused) break ;; esac
    if docker service ps "$SERVICO" --filter desired-state=running --format '{{.Image}} {{.CurrentState}}' | grep -q "^$IMAGEM Running"; then
      no_ar=sim; break
    fi
    sleep 2
  done
  if [ -z "$no_ar" ]; then
    docker service ps "$SERVICO" --no-trunc | head -5 >&2
    para "a versão nova não subiu. Se já havia uma antes, o Swarm volta para ela."
  fi

  # Guarda as 3 imagens mais novas deste site. Não toca nas de mais ninguém.
  docker image ls "$REPO_IMG" --format '{{.Tag}} {{.Repository}}:{{.Tag}}' | sort -t- -k2 -r | awk 'NR > 3 {print $2}' | xargs -r docker image rm >/dev/null 2>&1 || true

  echo "==> Conferindo pelo endereço"
  local lido=""
  for i in $(seq 30); do
    lido="$(curl -fsS -m 5 "$ENDERECO/versao.txt" 2>/dev/null || true)"
    [ "$lido" = "$versao" ] && break
    sleep 2
  done
  [ "$lido" = "$versao" ] || para "o container subiu, mas $ENDERECO ainda não mostra a versão $versao. Espere um minuto e abra o site."
  echo
  echo "NO AR: $ENDERECO   versão $versao"
}
principal "$@"; exit
