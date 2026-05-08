# Generated manually to avoid migrating pinned Bill work.

from django.db import migrations, models
import django.utils.timezone


class Migration(migrations.Migration):

    dependencies = [
        ("finance", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="budget",
            name="date_added",
            field=models.DateTimeField(default=django.utils.timezone.now),
        ),
        migrations.AlterField(
            model_name="budget",
            name="date_added",
            field=models.DateTimeField(auto_now_add=True),
        ),
    ]
