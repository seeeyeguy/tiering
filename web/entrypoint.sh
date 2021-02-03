#!/usr/bin/env sh

set -eu

        
# When running in prod mode enable HSTS
if [[ $MODE == "prod" ]]; then
    # We are using sed here to find lines in the nginx template
    # which contain the string %SENTINEL_HSTS%, and replace 
    # entire matching lines with the add_header directive stored
    # in the variable

    hsts_directive='add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";'
    
    sed '/%SENTINEL_HSTS%/c $hsts_directive' /etc/nginx/nginx.conf > /etc/nginx/nginx.conf
fi 

cat /etc/nginx/nginx.conf | head -n 50

exec "$@"