from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [("portfolio", "0002_alter_skill_category")]

    operations = [
        migrations.AddField(model_name="education", name="major_en", field=models.CharField(blank=True, max_length=200)),
        migrations.AddField(model_name="education", name="major_ar", field=models.CharField(blank=True, max_length=200)),
        migrations.AddField(model_name="education", name="location_en", field=models.CharField(blank=True, max_length=200)),
        migrations.AddField(model_name="education", name="location_ar", field=models.CharField(blank=True, max_length=200)),
        migrations.AddField(model_name="education", name="coursework_en", field=models.JSONField(blank=True, default=list)),
        migrations.AddField(model_name="education", name="coursework_ar", field=models.JSONField(blank=True, default=list)),
    ]
