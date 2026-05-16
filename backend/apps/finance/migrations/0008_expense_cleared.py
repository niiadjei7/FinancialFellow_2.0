# Generated manually to keep pinned Bill work out of migrations.

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("finance", "0007_period_overview"),
    ]

    operations = [
        migrations.AddField(
            model_name="expense",
            name="cleared",
            field=models.BooleanField(default=False),
        ),
    ]
