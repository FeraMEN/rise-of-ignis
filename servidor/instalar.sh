#!/bin/bash
# Servidor do Rise of Ignis em Linux (Ubuntu, ARM ou Intel). Rodar como root, uma vez:
#   curl -fsSL https://feramen.github.io/rise-of-ignis/servidor/instalar.sh | sudo bash
# Usa o próprio jogo publicado (Releases) como pacote, com o motor do Godot para Linux: servidor e jogo na mesma versão.
# Depois: ignis status | log | atualizar | copia | parar | ligar
set -euo pipefail
GODOT=4.7.2
REPO=FeraMEN/rise-of-ignis
CASA=/opt/ignis
PORTA=7777
[ "$(id -u)" = 0 ] || { echo "Rode com sudo."; exit 1; }
case "$(uname -m)" in aarch64) ARQ=arm64;; x86_64) ARQ=x86_64;; *) echo "Processador não suportado."; exit 1;; esac
echo "[1/5] Programas do sistema"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq; apt-get install -y -qq curl python3 libfontconfig1 iptables iptables-persistent > /dev/null
id ignis > /dev/null 2>&1 || useradd --system --create-home --home-dir $CASA/dados --shell /usr/sbin/nologin ignis
mkdir -p $CASA/copias

echo "[2/5] Motor do Godot $GODOT ($ARQ)"
if [ ! -x $CASA/RiseOfIgnis ]; then
# Do pacote oficial (mais de 1 GB) baixa só o arquivo que interessa.
python3 - "$GODOT" "$ARQ" "$CASA/RiseOfIgnis" <<'PY'
import io, sys, urllib.request, zipfile
versao, arq, saida = sys.argv[1:]
url = f"https://github.com/godotengine/godot/releases/download/{versao}-stable/Godot_v{versao}-stable_export_templates.tpz"
class Remoto(io.RawIOBase):
    def __init__(s):
        with urllib.request.urlopen(urllib.request.Request(url, method="HEAD"), timeout=60) as r: s.tam, s.p = int(r.headers["Content-Length"]), 0
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, d, de=0): s.p = {0: 0, 1: s.p, 2: s.tam}[de] + d; return s.p
    def readinto(s, b):
        fim = min(s.p + len(b), s.tam)
        if fim <= s.p: return 0
        with urllib.request.urlopen(urllib.request.Request(url, headers={"Range": f"bytes={s.p}-{fim - 1}"}), timeout=120) as r: d = r.read()
        b[:len(d)] = d; s.p += len(d); return len(d)
with zipfile.ZipFile(io.BufferedReader(Remoto(), 8 << 20)) as z, open(saida + ".novo", "wb") as f:
    with z.open(f"templates/linux_release.{arq}") as o:
        while parte := o.read(4 << 20): f.write(parte)
PY
chmod 755 $CASA/RiseOfIgnis.novo; mv $CASA/RiseOfIgnis.novo $CASA/RiseOfIgnis
fi

echo "[3/5] Comando 'ignis' e serviço"
cat > /usr/local/bin/ignis <<FIM
#!/bin/bash
# Cuidar do servidor do Rise of Ignis.
CASA=$CASA; REPO=$REPO
SAVES=\$CASA/dados/.local/share/Godot/app_userdata/MeuMMO/saves
[ "\$(id -u)" = 0 ] || exec sudo "\$0" "\$@"
copia() { [ -d "\$SAVES" ] || return 0; tar -czf "\$CASA/copias/saves_\$(date +%Y%m%d_%H%M%S).tar.gz" -C "\$(dirname "\$SAVES")" saves; ls -1t \$CASA/copias/*.tar.gz | tail -n +31 | xargs -r rm -f; }
baixar() {
	local dados versao soma
	dados=\$(curl -fsSL "https://api.github.com/repos/\$REPO/releases/latest")
	read -r versao soma < <(python3 -c 'import json,sys; d=json.load(sys.stdin); a=[x for x in d["assets"] if x["name"]=="RiseOfIgnis.exe"][0]; print(d["tag_name"], a["digest"].split(":")[1])' <<< "\$dados")
	if [ "\$versao" = "\$(cat \$CASA/versao 2>/dev/null)" ] && [ -f \$CASA/RiseOfIgnis.pck ]; then echo "Já está na versão \$versao."; return 1; fi
	echo "Baixando a versão \$versao..."
	curl -fsSL --retry 3 -o \$CASA/novo.pck "https://github.com/\$REPO/releases/download/\$versao/RiseOfIgnis.exe"
	echo "\$soma  \$CASA/novo.pck" | sha256sum -c --quiet || { echo "O arquivo chegou com defeito: nada mudou."; rm -f \$CASA/novo.pck; exit 1; }
	systemctl stop ignis 2>/dev/null || true
	mv \$CASA/novo.pck \$CASA/RiseOfIgnis.pck; echo "\$versao" > \$CASA/versao
}
case "\$1" in
	status) echo "Versão: \$(cat \$CASA/versao)"; systemctl status ignis --no-pager | head -12;;
	log) journalctl -u ignis -n "\${2:-60}" --no-pager;;
	atualizar) copia; baixar; systemctl start ignis; echo "Servidor ligado.";;
	baixar) baixar || true;;
	copia) copia; ls -1t \$CASA/copias | head -1;;
	parar) systemctl stop ignis; copia;;
	ligar) systemctl start ignis;;
	*) echo "ignis status | log [linhas] | atualizar | copia | parar | ligar";;
esac
FIM
chmod 755 /usr/local/bin/ignis
cat > /etc/systemd/system/ignis.service <<FIM
[Unit]
Description=Servidor do Rise of Ignis
After=network-online.target
Wants=network-online.target
[Service]
User=ignis
WorkingDirectory=$CASA
ExecStart=$CASA/RiseOfIgnis --headless -- --servidor --porta=$PORTA
Restart=always
RestartSec=5
NoNewPrivileges=yes
ProtectSystem=full
PrivateTmp=yes
[Install]
WantedBy=multi-user.target
FIM
cat > /etc/systemd/system/ignis-copia.service <<FIM
[Service]
Type=oneshot
ExecStart=/usr/local/bin/ignis copia
FIM
cat > /etc/systemd/system/ignis-copia.timer <<FIM
[Timer]
OnCalendar=*-*-* 05:00:00
Persistent=yes
[Install]
WantedBy=timers.target
FIM

echo "[4/5] O jogo"
ignis baixar
chown -R ignis:ignis $CASA/dados

echo "[5/5] Porta $PORTA (UDP) e ligar"
iptables -C INPUT -p udp --dport $PORTA -j ACCEPT 2>/dev/null || iptables -I INPUT -p udp --dport $PORTA -j ACCEPT
netfilter-persistent save > /dev/null 2>&1 || true
systemctl daemon-reload; systemctl enable --now ignis ignis-copia.timer > /dev/null 2>&1
echo "SERVIDOR INSTALADO (versão $(cat $CASA/versao))"
