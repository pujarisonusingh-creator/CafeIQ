#!/bin/sh
set -eu
port="${PORT:-10000}"
sed "s/__PORT__/${port}/g" /deploy/nginx.conf.template > /etc/nginx/conf.d/default.conf
exec nginx -g 'daemon off;'
