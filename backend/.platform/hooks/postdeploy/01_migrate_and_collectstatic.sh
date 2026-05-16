#!/bin/bash
set -e

cd /var/app/current

source /var/app/venv/*/bin/activate

python manage.py migrate --settings=config.settings.prod
python manage.py collectstatic --noinput --settings=config.settings.prod