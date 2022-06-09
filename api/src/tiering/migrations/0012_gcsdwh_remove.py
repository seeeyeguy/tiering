from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("tiering", "0011_emaillog_opportunity_id"),
    ]

    operations = [
        migrations.DeleteModel(name="ProgramManagerMapping"),
        migrations.DeleteModel(name="ContractManagerMapping"),
        migrations.DeleteModel(name="HomeCASMapping"),
    ]
