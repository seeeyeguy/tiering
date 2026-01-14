# Tiering API Development Image
FROM python:3.10

ARG APPDIR=/app/
WORKDIR ${APPDIR}

ENV PYTHONPATH=${APPDIR}
ENV PYTHONUNBUFFERED=1
ENV PIP_CERT=/etc/ssl/certs/ca-certificates.crt

# Support for MSSQL ODBC
RUN apt-get update && apt-get install -my cron wget gnupg libaio1t64 apt-transport-https ca-certificates dos2unix

# Download and install custom certificates 
RUN wget -c http://linuxrepo.rootforest.com/L3H/certs/l3harris_latest.tar.gz -O - | tar -xvz -C /usr/local/share/ca-certificates && \
    update-ca-certificates

RUN curl -fsSL https://packages.microsoft.com/keys/microsoft.asc | gpg --dearmor -o /usr/share/keyrings/microsoft.gpg
RUN echo "deb [arch=amd64 signed-by=/usr/share/keyrings/microsoft.gpg] https://packages.microsoft.com/debian/12/prod bookworm main" > /etc/apt/sources.list.d/mssql-release.list

RUN apt-get clean all && \
  apt-get --allow-releaseinfo-change update && \
  apt-get install -y vim && \
  apt-get dist-upgrade -y && \
  apt-get autoremove && \
  ACCEPT_EULA=Y apt-get install -y msodbcsql17 && \
  sed -i "s/\(CipherString *= *\).*/\1DEFAULT@SECLEVEL=1 /" "/etc/ssl/openssl.cnf" && \
  apt-get install --fix-missing -y sudo unixodbc-dev netcat-openbsd zip unzip libsasl2-dev libldap2-dev

WORKDIR /opt/oracle
RUN wget https://download.oracle.com/otn_software/linux/instantclient/instantclient-basiclite-linuxx64.zip && \
  unzip instantclient-basiclite-linuxx64.zip && rm -f instantclient-basiclite-linuxx64.zip && \
  cd /opt/oracle/instantclient* && rm -f *jdbc* *occi* *mysql* *README *jar uidrvci genezi adrci && \
  echo /opt/oracle/instantclient* > /etc/ld.so.conf.d/oracle-instantclient.conf && ldconfig

WORKDIR ${APPDIR}

ADD requirements.txt requirements.dev.txt ${APPDIR}
RUN pip install --upgrade pip && \
  pip install -r requirements.txt -r requirements.dev.txt

ADD pim_ingest.cron /etc/cron.d/pim_ingest.cron
RUN chmod 0644 /etc/cron.d/pim_ingest.cron

# Apply overwrite of /usr/local/lib/python3.9/site-packages/mozilla_django_oidc/auth.py
# I know this isn't great practice, but the library does not offer this as a setting.
ADD replacement_code/auth.py /usr/local/lib/python3.9/site-packages/mozilla_django_oidc/auth.py
ADD replacement_code/middleware.py /usr/local/lib/python3.9/site-packages/mozilla_django_oidc/middleware.py
ADD replacement_code/views.py /usr/local/lib/python3.9/site-packages/mozilla_django_oidc/views.py

COPY entrypoint.sh /entrypoint.sh
RUN chmod 777 /entrypoint.sh
RUN dos2unix /entrypoint.sh

# Configure user
ARG USER
ARG UID
RUN useradd --create-home --shell /bin/bash -u $UID -G users,sudo,root $USER && \
  mkdir -p /home/$USER/.ssh/ && \
  chown $USER:users /home/$USER/.ssh/ && \
  echo $USER:workspace | chpasswd && \
  echo "$USER ALL=(ALL:ALL) NOPASSWD: ALL" | sudo tee /etc/sudoers.d/dont-prompt-$USER-for-password

USER $USER
ENV HOME /home/$USER

ENTRYPOINT [ "/entrypoint.sh" ]
