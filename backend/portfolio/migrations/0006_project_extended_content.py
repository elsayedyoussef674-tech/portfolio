from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("portfolio", "0005_mediaasset"),
    ]

    operations = [
        migrations.AddField(model_name="project", name="problem_statement_en", field=models.TextField(blank=True)),
        migrations.AddField(model_name="project", name="problem_statement_ar", field=models.TextField(blank=True)),
        migrations.AddField(model_name="project", name="goals_en", field=models.JSONField(blank=True, default=list)),
        migrations.AddField(model_name="project", name="goals_ar", field=models.JSONField(blank=True, default=list)),
        migrations.AddField(model_name="project", name="implementation_details_en", field=models.TextField(blank=True)),
        migrations.AddField(model_name="project", name="implementation_details_ar", field=models.TextField(blank=True)),
        migrations.AddField(model_name="project", name="features_en", field=models.JSONField(blank=True, default=list)),
        migrations.AddField(model_name="project", name="features_ar", field=models.JSONField(blank=True, default=list)),
        migrations.AddField(model_name="project", name="results_en", field=models.JSONField(blank=True, default=list)),
        migrations.AddField(model_name="project", name="results_ar", field=models.JSONField(blank=True, default=list)),
        migrations.AddField(model_name="project", name="year", field=models.CharField(blank=True, default="", max_length=4)),
        migrations.AddField(model_name="project", name="gallery", field=models.JSONField(blank=True, default=list)),
    ]
