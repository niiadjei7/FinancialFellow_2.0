# Generated manually to support due dates on bills without migrating pinned Bill work.

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("finance", "0003_budget_is_bills_budget"),
    ]

    operations = [
        migrations.AddField(
            model_name="expense",
            name="due_date",
            field=models.DateField(blank=True, null=True),
        ),
    ]
