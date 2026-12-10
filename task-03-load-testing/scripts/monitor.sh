#!/usr/bin/env bash
# Linux: samples server CPU/memory and loopback traffic once a second. Usage: monitor.sh PID out.csv
pid=$1; out=$2
echo "time,server_cpu_percent,server_rss_mb,loopback_rx_kb_s" > "$out"
tick=$(getconf CLK_TCK)
cpu() { awk '{print $14+$15}' "/proc/$pid/stat"; }
rx() { awk '/ lo:/{sub(/.*:/,""); print $1}' /proc/net/dev; }
c0=$(cpu); n0=$(rx)
while kill -0 "$pid" 2>/dev/null; do
  sleep 1
  c1=$(cpu) || break; n1=$(rx)
  rss=$(awk '/VmRSS/{printf "%.1f",$2/1024}' "/proc/$pid/status")
  echo "$(date +%T),$(( (c1-c0)*100/tick )),$rss,$(( (n1-n0)/1024 ))" >> "$out"
  c0=$c1; n0=$n1
done
