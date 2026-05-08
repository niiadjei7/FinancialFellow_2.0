# Generated manually to keep pinned Bill work out of migrations.

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("finance", "0002_budget_date_added"),
    ]

    operations = [
        migrations.AddField(
            model_name="budget",
            name="is_bills_budget",
            field=models.BooleanField(default=False),
        ),
    ]
