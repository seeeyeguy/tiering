# Tiering API Development Image
FROM python:3.6

ARG APPDIR=/tiering/
WORKDIR ${APPDIR}

ENV PYTHONPATH ${APPDIR}
ENV PYTHONUNBUFFERED 1

# Support for MSSQL ODBC
RUN apt-get update && apt-get install -y cron wget gnupg apt-transport-https ca-certificates
RUN curl https://packages.microsoft.com/keys/microsoft.asc | apt-key add -
RUN curl https://packages.microsoft.com/config/debian/9/prod.list > /etc/apt/sources.list.d/mssql-release.list

RUN apt-get clean all && \
    apt-get update && \
    apt-get dist-upgrade -y && \
    apt-get autoremove && \
    apt-get -y install vim && \
    ACCEPT_EULA=Y apt-get install -y msodbcsql17 && \
    sed -i "s/\(CipherString *= *\).*/\1DEFAULT@SECLEVEL=1 /" "/etc/ssl/openssl.cnf" && \
    apt-get install --fix-missing -y sudo unixodbc-dev netcat zip unzip libsasl2-dev libldap2-dev

ADD requirements.txt requirements.dev.txt ${APPDIR}
RUN pip install --upgrade pip && \
    pip install -r requirements.txt -r requirements.dev.txt

ADD pim-ingest /etc/cron.d/pim-ingest
RUN chmod 0644 /etc/cron.d/pim-ingest

COPY entrypoint.sh /entrypoint.sh
RUN chmod 777 /entrypoint.sh

# Configure user
ARG USER
ARG UID
RUN useradd --create-home --shell /bin/bash -u $UID -G users,sudo,root $USER && \
    mkdir -p /home/$USER/.ssh/ && \
    chown $USER:users /home/$USER/.ssh/ && \
    echo $USER:workspace | chpasswd && \
    echo '%sudo ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers

USER $USER
ENV HOME /home/$USER

ENTRYPOINT [ "/entrypoint.sh" ]
