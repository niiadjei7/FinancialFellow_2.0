# Generated manually to support recurring monthly bill due days.

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("finance", "0004_expense_due_date"),
    ]

    operations = [
        migrations.AddField(
            model_name="expense",
            name="due_day",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
    ]
