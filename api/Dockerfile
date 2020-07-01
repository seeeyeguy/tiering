# Tiering API Development Image
FROM python:3.6

ARG APPDIR=/tiering/
WORKDIR ${APPDIR}

ENV PYTHONPATH ${APPDIR}
ENV PYTHONUNBUFFERED 1

# Support for MSSQL ODBC
RUN apt-get update && apt-get install -my cron wget gnupg apt-transport-https ca-certificates
RUN curl https://packages.microsoft.com/keys/microsoft.asc | apt-key add -
RUN curl https://packages.microsoft.com/config/debian/9/prod.list > /etc/apt/sources.list.d/mssql-release.list

RUN apt-get clean all && \
    apt-get update && \
    apt-get dist-upgrade -y && \
    apt-get autoremove && \
    # ACCEPT_EULA=Y apt-get install -y mssql-tools && \
    ACCEPT_EULA=Y apt-get install -y msodbcsql17 && \
    # apt-get install -y tdsodbc && \
    # echo 'export PATH="$PATH:/opt/mssql-tools/bin"' >> ~/.bash_profile && \
    # echo 'export PATH="$PATH:/opt/mssql-tools/bin"' >> ~/.bashrc && \
    # source ~/.bashrc && \
    sed -i "s/\(CipherString *= *\).*/\1DEFAULT@SECLEVEL=1 /" "/etc/ssl/openssl.cnf" && \
    apt-get install --fix-missing -y sudo unixodbc-dev netcat zip unzip libsasl2-dev libldap2-dev

ADD requirements.txt requirements.dev.txt ${APPDIR}
RUN pip install --upgrade pip && \
    pip install -r requirements.txt -r requirements.dev.txt

COPY pim_ingest.cron /etc/cron.d/pim_ingest.cron
RUN chmod 0644 /etc/cron.d/pim_ingest.cron
RUN crontab /etc/cron.d/pim_ingest.cron

COPY entrypoint.sh /entrypoint.sh
RUN chmod 777 /entrypoint.sh
ENTRYPOINT [ "/entrypoint.sh" ]
