from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("portfolio", "0009_certificate_credential_id"),
    ]

    operations = [
        migrations.AddField(
            model_name="profile",
            name="whatsapp_url",
            field=models.URLField(blank=True, default=""),
        ),
    ]
