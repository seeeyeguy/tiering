#!/usr/bin/env sh

set -eu

        
# When running in prod mode enable HSTS
if [[ $MODE == "prod" ]]; then
    # We are using sed here to find lines in the nginx template
    # which contain the string %SENTINEL_HSTS%, and replace 
    # entire matching lines with the add_header directive stored
    # in the variable
    sed -i '/%SENTINEL_HSTS%/c\add_header Strict-Transport-Security "max-age=3600; includeSubDomains; preload";' /etc/nginx/nginx.conf
    
fi 
cat /etc/nginx/nginx.conf

exec "$@"
